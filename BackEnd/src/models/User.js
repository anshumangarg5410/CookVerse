import mongoose from "mongoose";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { getDefaultThresholds } from "../services/nutritionIntelligenceService.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      minlength: [6, "Password must be at least 6 characters long"],
      select: false, // Do not return password by default in queries
    },
    googleId: {
      type: String,
      sparse: true,
      index: true,
      default: null,
    },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin"],
        message: "{VALUE} is not a permitted role",
      },
      default: "user",
    },
    phone: {
      type: String,
      default: "",
    },
    avatarUrl: {
      type: String,
      default: "",
    },
    avatar: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
      source: {
        type: String,
        enum: ["google", "cloudinary", "default"],
        default: "default",
      },
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Embedded Personalized Nutrition Profile
    nutritionProfile: {
      onboardingCompleted: {
        type: Boolean,
        default: false,
        index: true,
      },
      age: {
        type: Number,
        default: null,
      },
      sex: {
        type: String,
        default: null,
      },
      heightCm: {
        type: Number,
        default: null,
      },
      currentWeightKg: {
        type: Number,
        default: null,
      },
      targetWeightKg: {
        type: Number,
        default: null,
      },
      weightLastUpdated: {
        type: Date,
        default: null,
      },
      activityLevel: {
        type: String,
        default: "Moderately Active",
      },
      healthGoals: {
        type: [String],
        default: ["General healthy eating"],
      },
      healthGoalsOther: {
        type: String,
        default: "",
      },
      dietaryPreferences: {
        type: [String],
        default: [],
      },
      allergies: {
        type: [String],
        default: [],
      },
      excludedIngredients: {
        type: [
          {
            name: { type: String, required: true },
            expandedAliases: { type: [String], default: [] },
            addedAt: { type: Date, default: Date.now },
          },
        ],
        default: [],
      },
      configuredThresholds: {
        type: Object,
        default: () => ({ ...getDefaultThresholds() }),
      },
      thresholdVersion: {
        type: Number,
        default: 1,
      },
      lastUpdated: {
        type: Date,
        default: Date.now,
      },
    },
    // Embedded User Preferences
    preferences: {
      dietaryPreference: {
        type: String,
        default: null,
      },
      dietaryExclusions: {
        type: [String],
        default: [],
      },
      allergies: {
        type: [String],
        default: [],
      },
      healthGoals: {
        type: [String],
        default: [],
      },
      favoriteCuisines: {
        type: [String],
        default: [],
      },
      cookingExperience: {
        type: String,
        default: null,
      },
      preferredCookingTime: {
        type: String,
        default: null,
      },
      usualServings: {
        type: String,
        default: null,
      },
    },
    dietaryPreferences: {
      type: [String],
      default: [],
    },
    nutritionGoals: {
      type: Object,
      default: () => ({
        goal: "Maintain Weight",
        targetWeight: "",
        dailyCalories: 2000,
        proteinGoal: 60,
        activityLevel: "Moderately Active",
      }),
    },
    appPreferences: {
      type: Object,
      default: () => ({
        language: "English",
        theme: "Light",
        measurementUnits: "Metric (kg, g, kcal)",
        defaultServings: 2,
        recipeDisplay: "Grid View",
      }),
    },
    notifications: {
      type: Object,
      default: () => ({
        recipeRecommendations: true,
        mealPlanReminders: true,
        nutritionInsights: true,
        productScanAlerts: true,
        marketingUpdates: false,
      }),
    },
    recipeCollections: {
      type: [String],
      default: () => ["Breakfast", "Lunch", "Dinner", "Snacks", "High Protein", "Family Favorites"],
    },
    // Legacy embedded fields kept for migration compatibility and rollback safety
    savedRecipes: {
      type: Array,
      default: () => [],
    },
    savedProducts: {
      type: Array,
      default: () => [],
    },
    scanHistory: {
      type: Array,
      default: () => [],
    },
    customRecipes: {
      type: Array,
      default: () => [],
    },
    generatedRecipes: {
      type: Array,
      default: () => [],
    },
    shoppingList: {
      type: Array,
      default: () => [],
    },
    mealPlan: {
      type: Object,
      default: () => ({}),
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id ? ret._id.toString() : undefined;
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        return ret;
      },
    },
  }
);

/**
 * Pre-save middleware to hash password safely
 */
userSchema.pre("save", async function () {
  if (this.isModified("email")) {
    this.email = this.email.trim().toLowerCase();
  }

  // Keep avatar and avatarUrl fields synchronized
  if (this.avatar && this.avatar.url) {
    this.avatarUrl = this.avatar.url;
  } else if (this.avatarUrl && (!this.avatar || !this.avatar.url)) {
    this.avatar = {
      url: this.avatarUrl,
      publicId: this.avatar?.publicId || "",
      source: this.avatar?.source || "default",
    };
  }

  if (!this.isModified("password")) {
    return;
  }

  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);
  const salt = await bcrypt.genSalt(saltRounds);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Compare plain password with stored bcrypt hash
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) {
    const userWithPassword = await mongoose
      .model("User")
      .findById(this._id)
      .select("+password");
    if (!userWithPassword || !userWithPassword.password) {
      return false;
    }
    return bcrypt.compare(candidatePassword, userWithPassword.password);
  }
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Transform user into safe sanitized profile object
 */
userSchema.methods.toSafeObject = function () {
  const avatarObj = this.avatar && this.avatar.url
    ? {
        url: this.avatar.url,
        publicId: this.avatar.publicId || "",
        source: this.avatar.source || "default",
      }
    : {
        url: this.avatarUrl || "",
        publicId: this.avatar?.publicId || "",
        source: this.avatar?.source || (this.avatarUrl ? "default" : "default"),
      };

  return {
    id: this._id ? this._id.toString() : this.id,
    name: this.name,
    email: this.email,
    phone: this.phone || "",
    avatar: avatarObj,
    avatarUrl: avatarObj.url || this.avatarUrl || "",
    role: this.role || "user",
    onboardingCompleted: Boolean(this.onboardingCompleted),
    nutritionProfile: {
      onboardingCompleted: Boolean(this.nutritionProfile?.onboardingCompleted),
      age: this.nutritionProfile?.age ?? null,
      sex: this.nutritionProfile?.sex ?? null,
      heightCm: this.nutritionProfile?.heightCm ?? null,
      currentWeightKg: this.nutritionProfile?.currentWeightKg ?? null,
      targetWeightKg: this.nutritionProfile?.targetWeightKg ?? null,
      weightLastUpdated: this.nutritionProfile?.weightLastUpdated ?? null,
      activityLevel: this.nutritionProfile?.activityLevel || "Moderately Active",
      healthGoals: this.nutritionProfile?.healthGoals || ["General healthy eating"],
      healthGoalsOther: this.nutritionProfile?.healthGoalsOther || "",
      dietaryPreferences: this.nutritionProfile?.dietaryPreferences || [],
      allergies: this.nutritionProfile?.allergies || [],
      excludedIngredients: this.nutritionProfile?.excludedIngredients || [],
      configuredThresholds: this.nutritionProfile?.configuredThresholds || getDefaultThresholds(),
      thresholdVersion: this.nutritionProfile?.thresholdVersion || 1,
      lastUpdated: this.nutritionProfile?.lastUpdated || this.updatedAt || new Date(),
    },
    preferences: {
      dietaryPreference: this.preferences?.dietaryPreference || this.dietaryPreferences?.[0] || null,
      dietaryExclusions: this.preferences?.dietaryExclusions || [],
      allergies: this.preferences?.allergies || [],
      healthGoals: this.preferences?.healthGoals || [],
      favoriteCuisines: this.preferences?.favoriteCuisines || [],
      cookingExperience: this.preferences?.cookingExperience ?? null,
      preferredCookingTime: this.preferences?.preferredCookingTime ?? null,
      usualServings: this.preferences?.usualServings ?? null,
    },
    dietaryPreferences: this.dietaryPreferences || [],
    nutritionGoals: this.nutritionGoals || {
      goal: "Maintain Weight",
      targetWeight: "",
      dailyCalories: 2000,
      proteinGoal: 60,
      activityLevel: "Moderately Active",
    },
    appPreferences: this.appPreferences || {
      language: "English",
      theme: "Light",
      measurementUnits: "Metric (kg, g, kcal)",
      defaultServings: 2,
      recipeDisplay: "Grid View",
    },
    notifications: this.notifications || {
      recipeRecommendations: true,
      mealPlanReminders: true,
      nutritionInsights: true,
      productScanAlerts: true,
      marketingUpdates: false,
    },
    recipeCollections: this.recipeCollections || [
      "Breakfast",
      "Lunch",
      "Dinner",
      "Snacks",
      "High Protein",
      "Family Favorites",
    ],
    // Backwards compatibility references
    savedRecipes: this.savedRecipes || [],
    savedProducts: this.savedProducts || [],
    scanHistory: this.scanHistory || [],
    customRecipes: this.customRecipes || [],
    generatedRecipes: this.generatedRecipes || [],
    shoppingList: this.shoppingList || [],
    mealPlan: this.mealPlan || {},
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

/**
 * Generate cryptographically secure password reset token
 */
userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

  return resetToken;
};

export const User = mongoose.model("User", userSchema);
export default User;
