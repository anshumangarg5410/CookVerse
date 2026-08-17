import { NutritionLog } from "../models/nutritionLog.model.js";

export const getNutritionForDate = async (userId, dateStr) => {
  let log = await NutritionLog.findOne({ userId, date: dateStr });
  if (!log) {
    log = await NutritionLog.create({
      userId,
      date: dateStr,
      calories: 1840,
      protein: 142,
      carbs: 185,
      fats: 45,
      fiber: 12,
      water: 2.5,
    });
  }
  return log;
};

export const updateNutritionLog = async (userId, dateStr, data) => {
  return await NutritionLog.findOneAndUpdate(
    { userId, date: dateStr },
    { $set: data },
    { new: true, upsert: true }
  );
};
