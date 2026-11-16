import { FoodLog, User } from "../models/index.js";
import ApiError from "../utils/ApiError.js";

/**
 * Service managing user daily food logs and calorie counts
 */
export const foodLogService = {
  /**
   * Helper to retrieve user calorie & macro target thresholds
   */
  async getUserTargets(userId) {
    const user = await User.findById(userId).select("nutritionProfile").lean();
    const thresholds = user?.nutritionProfile?.configuredThresholds || {};

    const dailyCalories =
      Number(thresholds.dailyCalories?.value ?? thresholds.dailyCalories) || 2000;
    const proteinGrams =
      Number(thresholds.proteinGrams?.value ?? thresholds.proteinGrams) || 120;
    const carbsGrams =
      Number(thresholds.carbohydratesGrams?.value ?? thresholds.carbohydratesGrams) || 220;
    const fatGrams =
      Number(thresholds.fatGrams?.value ?? thresholds.fatGrams) || 65;

    return {
      dailyCalories,
      proteinGrams,
      carbsGrams,
      fatGrams,
    };
  },

  /**
   * Get or initialize a daily food log for a specific date
   */
  async getDailyLog(userId, date) {
    if (!userId || !date) {
      throw ApiError.badRequest("User ID and date are required.");
    }

    let log = await FoodLog.findOne({ userId, date });

    if (!log) {
      // Create empty document for date
      log = await FoodLog.create({
        userId,
        date,
        entries: [],
      });
    }

    const targets = await this.getUserTargets(userId);
    const summary = log.summary;

    const remainingCalories = Math.max(0, targets.dailyCalories - summary.totalCalories);
    const calorieProgressPercent = Math.min(
      100,
      Math.round((summary.totalCalories / targets.dailyCalories) * 100) || 0
    );

    return {
      date: log.date,
      entries: log.entries,
      summary,
      targets,
      remainingCalories,
      calorieProgressPercent,
    };
  },

  /**
   * Add a food item to a specific date's food diary
   */
  async addItem(userId, date, itemData) {
    if (!userId || !date || !itemData) {
      throw ApiError.badRequest("Missing required parameters to log food.");
    }

    let log = await FoodLog.findOne({ userId, date });

    if (!log) {
      log = new FoodLog({
        userId,
        date,
        entries: [],
      });
    }

    log.entries.push(itemData);
    await log.save();

    return this.getDailyLog(userId, date);
  },

  /**
   * Update an existing food item in a diary
   */
  async updateItem(userId, date, itemId, updateData) {
    const log = await FoodLog.findOne({ userId, date });
    if (!log) {
      throw ApiError.notFound("No food log found for this date.");
    }

    const item = log.entries.id(itemId);
    if (!item) {
      throw ApiError.notFound("Food item not found in diary.");
    }

    if (updateData.quantity !== undefined) item.quantity = updateData.quantity;
    if (updateData.calories !== undefined) item.calories = updateData.calories;
    if (updateData.protein !== undefined) item.protein = updateData.protein;
    if (updateData.carbs !== undefined) item.carbs = updateData.carbs;
    if (updateData.fat !== undefined) item.fat = updateData.fat;
    if (updateData.servingSize !== undefined) item.servingSize = updateData.servingSize;
    if (updateData.mealType !== undefined) item.mealType = updateData.mealType;

    await log.save();
    return this.getDailyLog(userId, date);
  },

  /**
   * Remove a food item from diary
   */
  async deleteItem(userId, date, itemId) {
    const log = await FoodLog.findOne({ userId, date });
    if (!log) {
      throw ApiError.notFound("No food log found for this date.");
    }

    const itemIndex = log.entries.findIndex((e) => e._id.toString() === itemId);
    if (itemIndex === -1) {
      throw ApiError.notFound("Food item not found in diary.");
    }

    log.entries.splice(itemIndex, 1);
    await log.save();

    return this.getDailyLog(userId, date);
  },

  /**
   * Get historical summary for recent days (e.g. 7 days)
   */
  async getWeeklyTrend(userId, daysCount = 7) {
    const today = new Date();
    const dates = [];

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }

    const logs = await FoodLog.find({
      userId,
      date: { $in: dates },
    }).lean();

    const targets = await this.getUserTargets(userId);
    const logsMap = new Map(logs.map((l) => [l.date, l]));

    const result = dates.map((dStr) => {
      const log = logsMap.get(dStr);
      let cal = 0;
      let pro = 0;
      let carbs = 0;
      let fat = 0;

      if (log && Array.isArray(log.entries)) {
        for (const e of log.entries) {
          cal += Number(e.calories) || 0;
          pro += Number(e.protein) || 0;
          carbs += Number(e.carbs) || 0;
          fat += Number(e.fat) || 0;
        }
      }

      return {
        date: dStr,
        calories: Math.round(cal),
        protein: Math.round(pro * 10) / 10,
        carbs: Math.round(carbs * 10) / 10,
        fat: Math.round(fat * 10) / 10,
        targetCalories: targets.dailyCalories,
      };
    });

    return {
      trends: result,
      targets,
    };
  },
};

export default foodLogService;
