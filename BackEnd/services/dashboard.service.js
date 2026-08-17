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

  const smartPantryItems = [
    ...expiringPantry.map((item) => ({
      id: item._id,
      name: item.ingredient || item.name || "Pantry Item",
      qty: item.quantity ? `${item.quantity} ${item.unit || ""}`.trim() : "Expiring Soon",
      alert: "EXPIRES SOON",
    })),
    ...lowStockPantry
      .filter((item) => !expiringPantry.some((e) => e._id.toString() === item._id.toString()))
      .map((item) => ({
        id: item._id,
        name: item.ingredient || item.name || "Pantry Item",
        qty: item.stockLevel !== undefined ? `${item.stockLevel}%` : item.quantity ? `${item.quantity} ${item.unit || ""}`.trim() : "Low Stock",
        alert: "LOW STOCK",
      })),
  ];

  const targetProtein = userProfile?.dailyTargets?.protein || 150;
  const currentProtein = nutritionToday?.protein || 0;
  const proteinRemaining = Math.max(0, targetProtein - currentProtein);

  return {
    user: {
      id: userProfile?._id,
      fullName: userProfile?.fullName || "",
      username: userProfile?.username || "",
      avatar: userProfile?.avatar || "",
      skillLevel: userProfile?.skillLevel || "beginner",
      streak: userProfile?.streak || 0,
      xp: userProfile?.xp || 0,
      level: userProfile?.level || 1,
      dietaryPreferences: userProfile?.dietaryPreferences || [],
    },
    expiringNotice:
      expiringPantry.length > 0
        ? `Your ${expiringPantry[0].ingredient || expiringPantry[0].name} expires soon.`
        : "No items expiring soon.",
    stats: {
      cookingStreakDays: achievement?.streakDays || userProfile?.streak || 0,
      proteinLeftGrams: proteinRemaining,
      achievementBadge: achievement?.badge || "Novice Chef",
    },
    todayPlan: mealPlan || {
      schedule: [],
    },
    activeCookingSession: activeCookingSession || null,
    nutrition: nutritionToday || {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
    },
    smartPantryAlerts: {
      expiringCount: expiringPantry.length,
      lowStockCount: lowStockPantry.length,
      items: smartPantryItems,
    },
    savedRecipeCount: savedCount || 0,
    recipeExperiments: recipeExperiments || [],
  };
};
