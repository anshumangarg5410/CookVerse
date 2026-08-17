import { MealPlan } from "../models/mealPlan.model.js";
import { ShoppingList } from "../models/shoppingList.model.js";

export const getMealPlan = async (userId) => {
  let plan = await MealPlan.findOne({ userId });
  if (!plan) {
    plan = await MealPlan.create({
      userId,
      weekStartDate: new Date(),
      Monday: [
        { type: "Breakfast", title: "Protein Oats", kcal: 340, time: "08:30 AM" },
        { type: "Lunch", title: "Butter Paneer", kcal: 420, time: "01:00 PM" },
        { type: "Snack", title: "Greek Yogurt", kcal: 180, time: "04:30 PM" },
        { type: "Dinner", title: "Spinach Pasta", kcal: 520, time: "08:00 PM" },
      ],
    });
  }
  return plan;
};

export const updateMealPlan = async (userId, planData) => {
  return await MealPlan.findOneAndUpdate({ userId }, planData, { new: true, upsert: true });
};

export const generateShoppingListFromPlan = async (userId) => {
  const sampleItems = [
    { ingredient: "Fresh Baby Spinach", quantity: "200", unit: "g" },
    { ingredient: "Paneer Cubes", quantity: "400", unit: "g" },
    { ingredient: "Garlic Cloves", quantity: "1", unit: "Head" },
    { ingredient: "Pine Nuts", quantity: "50", unit: "g" },
  ];

  await ShoppingList.deleteMany({ userId, generatedFromMealPlan: true });
  return await ShoppingList.insertMany(
    sampleItems.map((item) => ({ ...item, userId, generatedFromMealPlan: true }))
  );
};
