import mongoose from "mongoose";
import bcrypt from "bcrypt";
import crypto from "crypto";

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
      default: "+91 7889083418",
    },
    avatarUrl: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
      index: true,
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
        goal: "Gain Healthy Weight",
        targetWeight: "65 kg",
        dailyCalories: 3000,
        proteinGoal: 120,
        activityLevel: "Moderate (3-5 days/week)",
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
      default: () => [
        { id: "1", name: "Fresh Italian Basil", category: "Produce", checked: false },
        { id: "2", name: "Cherry Tomatoes (1 punnet)", category: "Produce", checked: true },
        { id: "3", name: "Extra Virgin Olive Oil (500ml)", category: "Pantry", checked: false },
        { id: "4", name: "Rigatoni or Penne Pasta (500g)", category: "Pantry", checked: false },
        { id: "5", name: "Fresh Atlantic Salmon (2 pcs)", category: "Meat & Seafood", checked: true },
        { id: "6", name: "Organic Hass Avocados (2 pcs)", category: "Produce", checked: false },
        { id: "7", name: "Greek Whole Milk Yogurt", category: "Dairy", checked: false },
        { id: "8", name: "Aged Parmigiano Reggiano", category: "Dairy", checked: true },
      ],
    },
    mealPlan: {
      type: Object,
      default: () => ({
        Mon: {
          breakfast: "Avocado & Poached Egg Toast",
          lunch: "Mediterranean Salmon Bowl",
          dinner: "Creamy Tomato & Basil Penne",
        },
        Tue: {
          breakfast: "Greek Yogurt Berry Parfait",
          lunch: "Quinoa Harvest Salad",
          dinner: "Grilled Herb Chicken Breast",
        },
        Wed: {
          breakfast: "Golden Oats with Chia & Honey",
          lunch: "Asian Sesame Tofu Stir-Fry",
          dinner: "Steamed Sea Bass with Veggies",
        },
        Thu: {
          breakfast: "Protein Banana Smoothie",
          lunch: "Turkey Avocado Wrap",
          dinner: "Vegetable Lentil Curry",
        },
        Fri: {
          breakfast: "Scrambled Eggs & Sourdough",
          lunch: "Chicken Caesar Power Bowl",
          dinner: "Wood-Fired Veggie Pizza",
        },
        Sat: {
          breakfast: "Buttermilk Protein Pancakes",
          lunch: "Salmon Poke Bowl",
          dinner: "Herb Crusted Lamb Chops",
        },
        Sun: {
          breakfast: "Berry Acai Breakfast Bowl",
          lunch: "Mediterranean Mezze Platter",
          dinner: "Slow-Cooked Beef Stew",
        },
      }),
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
