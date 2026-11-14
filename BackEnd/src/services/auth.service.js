import jwt from "jsonwebtoken";
import crypto from "crypto";
import {
  User,
  SavedRecipe,
  CustomRecipe,
  GeneratedRecipe,
  ScanHistory,
  SavedProduct,
  ShoppingList,
  MealPlan,
} from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import { getDefaultThresholds } from "./nutritionIntelligenceService.js";
import {
  isCloudinaryConfigured,
  uploadImageBuffer,
  uploadImageFromUrl,
  deleteImage,
} from "../config/cloudinary.js";

const getJwtSecret = () => process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET || "cookverse_default_dev_secret_key_99482";
const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || process.env.ACCESS_TOKEN_EXPIRY || "1d";
const isProduction = () => process.env.NODE_ENV === "production";

/**
 * Authentication Business Logic Service
 */
export class AuthService {
  /**
   * Generate signed JWT with strict algorithm
   */
  static generateToken(payload, expiresIn = getJwtExpiresIn()) {
    return jwt.sign(payload, getJwtSecret(), {
      expiresIn,
      algorithm: "HS256",
    });
  }

  /**
   * Verify JWT token
   */
  static verifyToken(token) {
    try {
      return jwt.verify(token, getJwtSecret(), {
        algorithms: ["HS256"],
      });
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        throw ApiError.unauthorized("Authentication token has expired. Please log in again.");
      }
      throw ApiError.unauthorized("Invalid authentication token.");
    }
  }

  /**
   * Calculate cookie options based on deployment environment
   */
  static getCookieOptions(rememberMe = false) {
    // 7 days if rememberMe, otherwise 1 day
    const maxAgeMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

    return {
      httpOnly: true, // Prevents JavaScript access (XSS mitigation)
      secure: isProduction(), // HTTPS only in production
      sameSite: isProduction() ? "none" : "lax", // Lax for local dev, None for cross-site prod
      maxAge: maxAgeMs,
      path: "/",
    };
  }

  /**
   * Register a new user
   */
  static async register({ name, email, password, preferences, dietaryExclusions, allergies, nutritionProfile }) {
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw ApiError.conflict("An account with this email address already exists.");
    }

    try {
      const userPreferences = {
        dietaryPreference: null,
        dietaryExclusions: [],
        allergies: [],
        healthGoals: [],
        favoriteCuisines: [],
        cookingExperience: null,
        preferredCookingTime: null,
        usualServings: null,
        ...(preferences || {}),
      };

      if (Array.isArray(dietaryExclusions)) {
        userPreferences.dietaryExclusions = dietaryExclusions;
      }
      if (Array.isArray(allergies)) {
        userPreferences.allergies = allergies;
      }

      let userNutritionProfile = {
        onboardingCompleted: false,
        age: null,
        sex: null,
        heightCm: null,
        currentWeightKg: null,
        targetWeightKg: null,
        weightLastUpdated: null,
        activityLevel: "Moderately Active",
        healthGoals: ["General healthy eating"],
        healthGoalsOther: "",
        dietaryPreferences: [],
        allergies: [],
        configuredThresholds: getDefaultThresholds(),
        thresholdVersion: 1,
      };

      let isOnboardingDone = false;

      if (nutritionProfile && typeof nutritionProfile === "object") {
        isOnboardingDone = Boolean(nutritionProfile.onboardingCompleted ?? true);
        userNutritionProfile = {
          ...userNutritionProfile,
          onboardingCompleted: isOnboardingDone,
          age: nutritionProfile.age ? Number(nutritionProfile.age) : null,
          sex: nutritionProfile.sex || null,
          heightCm: nutritionProfile.heightCm ? Number(nutritionProfile.heightCm) : null,
          currentWeightKg: nutritionProfile.currentWeightKg ? Number(nutritionProfile.currentWeightKg) : null,
          targetWeightKg: nutritionProfile.targetWeightKg ? Number(nutritionProfile.targetWeightKg) : null,
          weightLastUpdated: nutritionProfile.currentWeightKg ? new Date() : null,
          activityLevel: nutritionProfile.activityLevel || "Moderately Active",
          healthGoals: Array.isArray(nutritionProfile.healthGoals) && nutritionProfile.healthGoals.length > 0
            ? nutritionProfile.healthGoals
            : ["General healthy eating"],
          healthGoalsOther: nutritionProfile.healthGoalsOther || "",
          dietaryPreferences: Array.isArray(nutritionProfile.dietaryPreferences) ? nutritionProfile.dietaryPreferences : [],
          allergies: Array.isArray(nutritionProfile.allergies) ? nutritionProfile.allergies : [],
        };

        if (Array.isArray(nutritionProfile.dietaryPreferences) && nutritionProfile.dietaryPreferences.length > 0) {
          userPreferences.dietaryPreference = nutritionProfile.dietaryPreferences[0];
        }
        if (Array.isArray(nutritionProfile.allergies) && nutritionProfile.allergies.length > 0) {
          userPreferences.allergies = nutritionProfile.allergies;
        }
      }

      // Create user (role always defaults to 'user' to prevent privilege escalation)
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: "user",
        onboardingCompleted: isOnboardingDone,
        preferences: userPreferences,
        nutritionProfile: userNutritionProfile,
      });

      const token = this.generateToken(
        {
          id: user._id ? user._id.toString() : user.id,
          role: user.role || "user",
        },
        getJwtExpiresIn()
      );

      const cookieOptions = this.getCookieOptions(false);

      return {
        user: typeof user.toSafeObject === "function" ? user.toSafeObject() : user,
        token,
        cookieOptions,
      };
    } catch (error) {
      // Handle MongoDB unique constraint race condition
      if (error.code === 11000) {
        throw ApiError.conflict("An account with this email address already exists.");
      }
      throw error;
    }
  }

  /**
   * Authenticate or register a user with Google OAuth profile
   */
  static async googleLoginOrRegister({ googleId, email, name, avatarUrl }) {
    if (!email) {
      throw ApiError.badRequest("Google account must provide an email address.");
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = await User.findOne({
      $or: [{ googleId }, { email: normalizedEmail }],
    });

    let isNewUser = false;

    // 1. Verify and format Google profile image
    let avatarData = {
      url: "",
      publicId: "",
      source: "default",
    };

    const isGooglePhoto =
      typeof avatarUrl === "string" &&
      avatarUrl.startsWith("https://") &&
      (avatarUrl.includes("googleusercontent.com") ||
        avatarUrl.includes("ggpht.com") ||
        avatarUrl.includes("google.com"));

    if (isGooglePhoto) {
      avatarData.url = avatarUrl;
      avatarData.source = "google";

      // Server-side import into Cloudinary if configured
      if (isCloudinaryConfigured()) {
        try {
          const uploadRes = await uploadImageFromUrl(avatarUrl, {
            folder: "cookverse/avatars/google",
          });
          if (uploadRes?.secure_url) {
            avatarData.url = uploadRes.secure_url;
            avatarData.publicId = uploadRes.public_id;
            avatarData.source = "google";
          }
        } catch (err) {
          console.warn("Could not import Google photo to Cloudinary, using Google photo directly:", err.message);
        }
      }
    }

    if (user) {
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        modified = true;
      }

      // Do NOT overwrite user's manually uploaded Cloudinary photo
      const hasCustomUpload = user.avatar?.source === "cloudinary" && user.avatar?.url;
      if (!hasCustomUpload && avatarData.url) {
        if (
          user.avatar?.publicId &&
          user.avatar.publicId !== avatarData.publicId &&
          user.avatar.source === "google"
        ) {
          deleteImage(user.avatar.publicId).catch(() => null);
        }
        user.avatar = avatarData;
        user.avatarUrl = avatarData.url;
        modified = true;
      }

      if (modified) {
        await user.save();
      }
    } else {
      // New user: Create user with Google profile
      isNewUser = true;
      const randomPassword = crypto.randomBytes(32).toString("hex");

      const userPreferences = {
        dietaryPreference: null,
        dietaryExclusions: [],
        allergies: [],
        favoriteCuisines: [],
        spiceLevel: "Medium",
        maxCookingTimeMinutes: 45,
        defaultServings: 2,
        skillLevel: "Intermediate",
      };

      const userNutritionProfile = {
        onboardingCompleted: false,
        age: null,
        sex: null,
        heightCm: null,
        currentWeightKg: null,
        targetWeightKg: null,
        weightLastUpdated: null,
        activityLevel: "Moderately Active",
        healthGoals: ["General healthy eating"],
        healthGoalsOther: "",
        dietaryPreferences: [],
        allergies: [],
        configuredThresholds: getDefaultThresholds(),
        thresholdVersion: 1,
      };

      user = await User.create({
        name: name ? name.trim() : normalizedEmail.split("@")[0],
        email: normalizedEmail,
        password: randomPassword,
        googleId,
        avatar: avatarData,
        avatarUrl: avatarData.url || "",
        authProvider: "google",
        role: "user",
        onboardingCompleted: false,
        preferences: userPreferences,
        nutritionProfile: userNutritionProfile,
      });
    }

    const token = this.generateToken(
      {
        id: user._id ? user._id.toString() : user.id,
        role: user.role || "user",
      },
      getJwtExpiresIn()
    );

    const cookieOptions = this.getCookieOptions(true);

    return {
      user: typeof user.toSafeObject === "function" ? user.toSafeObject() : user,
      token,
      cookieOptions,
      isNewUser,
    };
  }

  /**
   * Upload or replace user profile picture via Cloudinary
   */
  static async uploadAvatar(userId, fileBuffer) {
    if (!fileBuffer || fileBuffer.length === 0) {
      throw ApiError.badRequest("No image data provided for avatar upload.");
    }

    if (!isCloudinaryConfigured()) {
      throw ApiError.serviceUnavailable(
        "Cloudinary is not configured on the server. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound("User not found.");
    }

    const oldPublicId = user.avatar?.publicId;

    // 1. Upload new image to Cloudinary with square smart cropping
    const uploadResult = await uploadImageBuffer(fileBuffer, {
      folder: "cookverse/avatars",
    });

    // 2. Persist to MongoDB
    user.avatar = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      source: "cloudinary",
    };
    user.avatarUrl = uploadResult.secure_url;
    await user.save();

    // 3. Delete previous image from Cloudinary if it existed
    if (oldPublicId && oldPublicId !== uploadResult.public_id) {
      deleteImage(oldPublicId).catch((err) =>
        console.warn("Could not delete previous avatar from Cloudinary:", err.message)
      );
    }

    return typeof user.toSafeObject === "function" ? user.toSafeObject() : user;
  }

  /**
   * Delete current user avatar and restore default avatar
   */
  static async deleteAvatar(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound("User not found.");
    }

    const oldPublicId = user.avatar?.publicId;

    user.avatar = {
      url: "",
      publicId: "",
      source: "default",
    };
    user.avatarUrl = "";
    await user.save();

    // Clean up asset from Cloudinary
    if (oldPublicId) {
      deleteImage(oldPublicId).catch((err) =>
        console.warn("Could not delete avatar asset from Cloudinary:", err.message)
      );
    }

    return typeof user.toSafeObject === "function" ? user.toSafeObject() : user;
  }

  /**
   * Authenticate user and generate session token
   */
  static async login({ email, password, rememberMe = false }) {
    const normalizedEmail = email.trim().toLowerCase();

    // Fetch user and explicitly select password
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    // Generic error message to prevent account enumeration
    const invalidCredentialsMessage = "Invalid email or password.";

    if (!user) {
      throw ApiError.unauthorized(invalidCredentialsMessage);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized(invalidCredentialsMessage);
    }

    // Generate token
    const token = this.generateToken(
      {
        id: user._id.toString(),
        role: user.role,
      },
      rememberMe ? "7d" : getJwtExpiresIn()
    );

    const cookieOptions = this.getCookieOptions(rememberMe);

    return {
      user: user.toSafeObject(),
      token,
      cookieOptions,
    };
  }

  /**
   * Retrieve current user profile by ID
   */
  static async getCurrentUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.unauthorized("The authenticated user account no longer exists.");
    }
    return user.toSafeObject();
  }

  /**
   * Process forgot password request and generate secure reset token
   */
  static async forgotPassword(email) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // For security and privacy, always return the same generic message
    const genericResponse = {
      message: "If an account with this email exists, password reset instructions have been sent.",
    };

    if (!user) {
      return genericResponse;
    }

    // Generate reset token and expiration
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetUrl = `${clientUrl}/reset-password?token=${resetToken}`;

    console.log(`\n🔑 [PASSWORD RESET] Token generated for: ${user.email}`);
    console.log(`🔗 [PASSWORD RESET] Reset URL: ${resetUrl}\n`);

    return {
      ...genericResponse,
      // Provide token and URL in non-production for convenient testing
      ...(process.env.NODE_ENV !== "production" ? { resetToken, resetUrl } : {}),
    };
  }

  /**
   * Reset user password using token
   */
  static async resetPassword({ token, password }) {
    if (!token) {
      throw ApiError.badRequest("Password reset token is required.");
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token.trim())
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw ApiError.badRequest("Password reset token is invalid or has expired.");
    }

    // Update password (pre-save middleware will automatically hash it)
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return {
      message: "Password has been reset successfully. You can now log in with your new password.",
    };
  }

  /**
   * Update user basic profile (name, phone, avatarUrl)
   */
  static async updateProfile(userId, { name, phone, avatarUrl }) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.unauthorized("User account not found.");
    }

    if (name && name.trim()) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl.trim();

    await user.save();
    return user.toSafeObject();
  }

  /**
   * Update user dietary, nutrition, app preferences, and notifications
   * Prevents mass assignment of privileged fields (role, email, password, etc.)
   */
  static async updatePreferences(userId, data) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.unauthorized("User account not found.");
    }

    // Defense-in-depth: explicitly disallow privilege and identity fields
    const safeData = { ...data };
    delete safeData.role;
    delete safeData.email;
    delete safeData.password;
    delete safeData._id;
    delete safeData.id;
    delete safeData.resetPasswordToken;
    delete safeData.resetPasswordExpires;

    if (safeData.onboardingCompleted !== undefined) {
      user.onboardingCompleted = Boolean(safeData.onboardingCompleted);
    }

    if (safeData.preferences) {
      user.preferences = {
        ...(user.preferences || {}),
        ...safeData.preferences,
      };

      if (safeData.preferences.dietaryPreference !== undefined) {
        user.preferences.dietaryPreference = safeData.preferences.dietaryPreference;
        if (safeData.preferences.dietaryPreference) {
          user.dietaryPreferences = [safeData.preferences.dietaryPreference];
        } else {
          user.dietaryPreferences = [];
        }
      }
      if (safeData.preferences.usualServings) {
        const servingsNum = parseInt(safeData.preferences.usualServings, 10);
        if (!isNaN(servingsNum)) {
          user.appPreferences = {
            ...user.appPreferences,
            defaultServings: servingsNum,
          };
        }
      }
      user.markModified("preferences");
    }

    if (Array.isArray(safeData.dietaryExclusions)) {
      user.preferences = user.preferences || {};
      user.preferences.dietaryExclusions = safeData.dietaryExclusions;
      user.markModified("preferences");
    }
    if (Array.isArray(safeData.allergies)) {
      user.preferences = user.preferences || {};
      user.preferences.allergies = safeData.allergies;
      user.markModified("preferences");
    }

    if (safeData.dietaryPreferences) user.dietaryPreferences = safeData.dietaryPreferences;
    if (safeData.nutritionGoals) user.nutritionGoals = { ...user.nutritionGoals, ...safeData.nutritionGoals };
    if (safeData.appPreferences) user.appPreferences = { ...user.appPreferences, ...safeData.appPreferences };
    if (safeData.notifications) user.notifications = { ...user.notifications, ...safeData.notifications };

    if (safeData.nutritionProfile) {
      const existing = user.nutritionProfile || {};
      const incoming = safeData.nutritionProfile;

      let weightLastUpdated = existing.weightLastUpdated;
      if (
        incoming.currentWeightKg !== undefined &&
        incoming.currentWeightKg !== existing.currentWeightKg
      ) {
        weightLastUpdated = new Date();
      }

      user.nutritionProfile = {
        ...existing,
        ...incoming,
        weightLastUpdated: incoming.weightLastUpdated || weightLastUpdated || existing.weightLastUpdated,
        lastUpdated: new Date(),
      };

      if (incoming.onboardingCompleted !== undefined) {
        user.nutritionProfile.onboardingCompleted = Boolean(incoming.onboardingCompleted);
        user.onboardingCompleted = Boolean(incoming.onboardingCompleted);
      }

      user.markModified("nutritionProfile");
    }

    user.markModified("nutritionGoals");
    user.markModified("appPreferences");
    user.markModified("notifications");

    await user.save();
    return typeof user.toSafeObject === "function" ? user.toSafeObject() : user;
  }

  /**
   * Change password for logged-in user
   */
  static async changePassword(userId, { currentPassword, newPassword }) {
    if (!currentPassword || !newPassword) {
      throw ApiError.badRequest("Current password and new password are required.");
    }
    if (newPassword.length < 6) {
      throw ApiError.badRequest("New password must be at least 6 characters long.");
    }

    const user = await User.findById(userId).select("+password");
    if (!user) {
      throw ApiError.unauthorized("User account not found.");
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw ApiError.badRequest("Current password is incorrect.");
    }

    user.password = newPassword;
    await user.save();
    return { message: "Password updated successfully." };
  }

  /**
   * Permanently delete user account (strictly requires password confirmation)
   */
  static async deleteAccount(userId, password) {
    if (!password || typeof password !== "string" || !password.trim()) {
      throw ApiError.badRequest("Password confirmation is required to delete your account.");
    }

    const user = await User.findById(userId).select("+password");
    if (!user) {
      throw ApiError.unauthorized("User account not found.");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.badRequest("Incorrect password for account deletion confirmation.");
    }

    await User.findByIdAndDelete(userId);
    return { message: "User account permanently deleted." };
  }

  /**
   * Export all user data as JSON
   */
  static async exportData(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.unauthorized("User account not found.");
    }

    const [
      savedDocs,
      customDocs,
      generatedDocs,
      shoppingDoc,
      scanDocs,
      productDocs,
      mealPlanDoc,
    ] = await Promise.all([
      SavedRecipe.find({ userId: user._id }).sort({ savedAt: -1 }).lean(),
      CustomRecipe.find({ userId: user._id }).sort({ createdAt: -1 }).lean(),
      GeneratedRecipe.find({ userId: user._id }).sort({ createdAt: -1 }).lean(),
      ShoppingList.findOne({ userId: user._id }).lean(),
      ScanHistory.find({ userId: user._id }).sort({ scannedAt: -1 }).lean(),
      SavedProduct.find({ userId: user._id }).sort({ savedAt: -1 }).lean(),
      MealPlan.findOne({ userId: user._id }).sort({ updatedAt: -1 }).lean(),
    ]);

    const safeUser = user.toSafeObject();
    const recipeCollections = user.recipeCollections?.length
      ? user.recipeCollections
      : ["Breakfast", "Lunch", "Dinner", "Snacks", "High Protein", "Family Favorites"];

    const savedRecipes = (savedDocs && savedDocs.length > 0)
      ? savedDocs.map((r) => ({ ...r, id: r.recipeId }))
      : (safeUser.savedRecipes || []);

    const customRecipes = (customDocs && customDocs.length > 0)
      ? customDocs.map((r) => ({ ...r, id: r.recipeId }))
      : (safeUser.customRecipes || []);

    const generatedRecipes = (generatedDocs && generatedDocs.length > 0)
      ? generatedDocs.map((r) => ({ ...r, id: r.recipeId }))
      : (user.generatedRecipes || []);

    const shoppingList = (shoppingDoc?.items && shoppingDoc.items.length > 0)
      ? shoppingDoc.items
      : (safeUser.shoppingList || []);

    const scanHistory = (scanDocs && scanDocs.length > 0)
      ? scanDocs.map((s) => ({ ...s, id: s._id ? String(s._id) : s.barcode }))
      : (safeUser.scanHistory || []);

    const savedProducts = (productDocs && productDocs.length > 0)
      ? productDocs.map((p) => ({ ...p, id: p.barcode }))
      : (safeUser.savedProducts || []);

    const mealPlan = mealPlanDoc?.planData || safeUser.mealPlan || {};

    return {
      metadata: {
        platform: "CookVerse",
        version: "1.0",
        exportDate: new Date().toISOString(),
        exportedBy: user.email,
        summary: {
          savedRecipesCount: savedRecipes.length,
          customRecipesCount: customRecipes.length,
          generatedRecipesCount: generatedRecipes.length,
          recipeCollectionsCount: recipeCollections.length,
          shoppingListItemsCount: shoppingList.length,
          scannedProductsCount: scanHistory.length,
          savedProductsCount: savedProducts.length,
        },
      },
      profile: {
        id: safeUser.id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        avatarUrl: safeUser.avatarUrl,
        role: safeUser.role,
        onboardingCompleted: safeUser.onboardingCompleted,
        memberSince: safeUser.createdAt,
        lastUpdated: safeUser.updatedAt,
      },
      preferences: {
        dietary: safeUser.preferences,
        dietaryPreferences: safeUser.dietaryPreferences,
        nutritionGoals: safeUser.nutritionGoals,
        appPreferences: safeUser.appPreferences,
        notifications: safeUser.notifications,
      },
      savedRecipes,
      customRecipes,
      recipeCollections,
      generatedRecipes,
      shoppingList,
      mealPlan,
      scanHistory,
      savedProducts,
      // Preserved for backwards compatibility
      exportDate: new Date().toISOString(),
      platform: "CookVerse",
      user: safeUser,
    };
  }
}

export default AuthService;
