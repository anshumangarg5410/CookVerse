import { MealPlan } from "../models/mealPlan.model.js";
import { ShoppingList } from "../models/shoppingList.model.js";

export const getMealPlan = async (userId) => {
  let plan = await MealPlan.findOne({ userId });
  if (!plan) {
    plan = await MealPlan.create({
      userId,
      weekStartDate: new Date(),
      schedule: [],
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: [],
    });
  }
  return plan;
};

export const updateMealPlan = async (userId, planData) => {
  return await MealPlan.findOneAndUpdate({ userId }, planData, { new: true, upsert: true });
};

export const generateShoppingListFromPlan = async (userId) => {
  const plan = await MealPlan.findOne({ userId });
  const itemsToInsert = [];

  if (plan) {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    days.forEach((day) => {
      if (Array.isArray(plan[day])) {
        plan[day].forEach((meal) => {
          if (meal.ingredients && Array.isArray(meal.ingredients)) {
            meal.ingredients.forEach((ing) => {
              itemsToInsert.push({
                ingredient: typeof ing === "string" ? ing : ing.name || ing.ingredient,
                quantity: typeof ing === "object" ? ing.quantity || "1" : "1",
                unit: typeof ing === "object" ? ing.unit || "unit" : "unit",
                userId,
                generatedFromMealPlan: true,
              });
            });
          }
        });
      }
    });
  }

  await ShoppingList.deleteMany({ userId, generatedFromMealPlan: true });
  if (itemsToInsert.length > 0) {
    return await ShoppingList.insertMany(itemsToInsert);
  }
  return [];
};
