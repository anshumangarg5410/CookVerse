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
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
      select: false, // Do not return password by default in queries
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
    onboardingCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },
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
    recipeCollections: {
      type: Array,
      default: () => ["Breakfast", "Lunch", "Dinner", "Snacks", "High Protein", "Family Favorites"],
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
  // Normalize email to lowercase
  if (this.isModified("email")) {
    this.email = this.email.trim().toLowerCase();
  }

  // Only hash password if it has been modified (or is new)
  if (!this.isModified("password")) {
    return;
  }

  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);
  const salt = await bcrypt.genSalt(saltRounds);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Instance method to compare candidate password with stored hash
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) {
    throw new Error("Password field was not selected in query");
  }
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Return safe public profile without sensitive fields
 */
userSchema.methods.toSafeObject = function () {
  return {
    id: this._id ? this._id.toString() : this.id,
    name: this.name,
    email: this.email,
    phone: this.phone || "+91 7889083418",
    avatarUrl:
      this.avatarUrl ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    role: this.role,
    onboardingCompleted: this.onboardingCompleted ?? false,
    nutritionProfile: {
      onboardingCompleted: this.nutritionProfile?.onboardingCompleted ?? false,
      age: this.nutritionProfile?.age ?? null,
      sex: this.nutritionProfile?.sex ?? null,
      heightCm: this.nutritionProfile?.heightCm ?? null,
      currentWeightKg: this.nutritionProfile?.currentWeightKg ?? null,
      targetWeightKg: this.nutritionProfile?.targetWeightKg ?? null,
      weightLastUpdated: this.nutritionProfile?.weightLastUpdated ?? null,
      activityLevel: this.nutritionProfile?.activityLevel ?? "Moderately Active",
      healthGoals: this.nutritionProfile?.healthGoals?.length
        ? this.nutritionProfile.healthGoals
        : ["General healthy eating"],
      healthGoalsOther: this.nutritionProfile?.healthGoalsOther ?? "",
      dietaryPreferences: this.nutritionProfile?.dietaryPreferences ?? [],
      allergies: this.nutritionProfile?.allergies ?? [],
      configuredThresholds: this.nutritionProfile?.configuredThresholds ?? getDefaultThresholds(),
      thresholdVersion: this.nutritionProfile?.thresholdVersion ?? 1,
      lastUpdated: this.nutritionProfile?.lastUpdated ?? this.updatedAt ?? new Date(),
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
      goal: "Gain Healthy Weight",
      targetWeight: "65 kg",
      dailyCalories: 3000,
      proteinGoal: 120,
      activityLevel: "Moderate (3-5 days/week)",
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
    savedRecipes: this.savedRecipes || [],
    savedProducts: this.savedProducts || [],
    scanHistory: this.scanHistory || [],
    customRecipes: this.customRecipes || [],
    recipeCollections: this.recipeCollections || [
      "Breakfast",
      "Lunch",
      "Dinner",
      "Snacks",
      "High Protein",
      "Family Favorites",
    ],
    generatedRecipes: this.generatedRecipes || [],
    shoppingList: this.shoppingList || [],
    mealPlan: this.mealPlan || {},
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

/**
 * Generate cryptographically secure password reset token
 * Sets hashed token and 15-minute expiration
 */
userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // Token valid for 15 minutes
  this.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

  return resetToken;
};

export const User = mongoose.model("User", userSchema);
export default User;
