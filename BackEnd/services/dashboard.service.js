import { User } from "../models/user.model.js";
import { Recipe } from "../models/recipe.model.js";
import { RecipeVault } from "../models/recipeVault.model.js";
import { Pantry } from "../models/pantry.model.js";
import { NutritionLog } from "../models/nutritionLog.model.js";
import { MealPlan } from "../models/mealPlan.model.js";
import { CookingSession } from "../models/cookingSession.model.js";
import { Achievement } from "../models/achievement.model.js";

export const getDashboardOverview = async (userId) => {
  const todayStr = new Date().toISOString().split("T")[0];

  // Parallel query execution for high performance
  const [
    userProfile,
    nutritionToday,
    mealPlan,
    expiringPantry,
    lowStockPantry,
    savedCount,
    activeCookingSession,
    achievement,
    recipeExperiments,
  ] = await Promise.all([
    User.findById(userId).select("-password -refreshToken"),
    NutritionLog.findOne({ userId, date: todayStr }),
    MealPlan.findOne({ userId }),
    Pantry.find({ userId, expiryDate: { $lte: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) } }),
    Pantry.find({ userId, stockLevel: { $lte: 20 } }),
    RecipeVault.countDocuments({ userId }),
    CookingSession.findOne({ userId, completed: false }).sort({ updatedAt: -1 }),
    Achievement.findOne({ userId }),
    Recipe.find({ public: true }).limit(3),
  ]);

  return {
    user: {
      id: userProfile?._id,
      fullName: userProfile?.fullName || "Sarah Jenkins",
      username: userProfile?.username || "sarah_j",
      avatar: userProfile?.avatar || "",
      skillLevel: userProfile?.skillLevel || "intermediate",
      streak: userProfile?.streak || 12,
      xp: userProfile?.xp || 4500,
      level: userProfile?.level || 12,
      dietaryPreferences: userProfile?.dietaryPreferences || ["vegetarian"],
    },
    expiringNotice: expiringPantry.length > 0 ? `Your ${expiringPantry[0].ingredient} expires tomorrow.` : "Your pantry stock is healthy.",
    stats: {
      cookingStreakDays: achievement?.streakDays || userProfile?.streak || 12,
      proteinLeftGrams: 42,
      achievementBadge: "Protein Master",
    },
    todayPlan: mealPlan || {
      schedule: [
        { type: "Breakfast", title: "Protein Oats", kcal: 340, time: "08:30 AM", status: "completed" },
        { type: "Lunch", title: "Butter Paneer", kcal: 420, time: "01:00 PM", status: "active" },
        { type: "Snack", title: "Greek Yogurt", kcal: 180, time: "04:30 PM", status: "upcoming" },
        { type: "Dinner", title: "Spinach Pasta", kcal: 520, time: "08:00 PM", status: "upcoming" },
      ],
    },
    activeCookingSession: activeCookingSession || {
      recipeTitle: "Pesto Gnocchi",
      currentStep: 4,
      totalSteps: 12,
      timeLeft: "12:40",
      task: "Sauté minced garlic until golden brown...",
    },
    nutrition: nutritionToday || {
      calories: 1840,
      protein: 142,
      carbs: 185,
      fats: 45,
      fiber: 12,
    },
    smartPantryAlerts: {
      expiringCount: expiringPantry.length,
      lowStockCount: lowStockPantry.length,
      items: [
        { name: "Olive Oil", qty: "15%", alert: "LOW STOCK" },
        { name: "Pink Salt", qty: "85%", alert: "HEALTHY" },
        { name: "Baby Spinach", qty: "1 Bag", alert: "EXPIRES TOMORROW" },
      ],
    },
    savedRecipeCount: savedCount || 6,
    recipeExperiments: recipeExperiments || [],
  };
};
