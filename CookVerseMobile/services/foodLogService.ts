import { API_ENDPOINTS } from "../constants/api";
import { authService } from "./authService";
import { apiFetch } from "./apiClient";
import { storage } from "../utils/storage";

const LOCAL_FOOD_LOG_PREFIX = "cookverse_food_log_";

export interface FoodDiaryItem {
  _id?: string;
  id?: string;
  name: string;
  brand?: string;
  mealType: "breakfast" | "lunch" | "snacks" | "dinner";
  servingSize?: string;
  quantity?: number;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  source?: "manual" | "barcode" | "recipe" | "ai_recipe";
  sourceId?: string;
  imageUrl?: string;
  healthVerdict?: "healthy" | "unhealthy" | "caution";
  healthNotes?: string;
  loggedAt?: string;
}

export interface DailyFoodSummary {
  calorieGoal: number;
  totalCalories: number;
  remainingCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface DailyFoodLog {
  date: string;
  summary: DailyFoodSummary;
  meals: {
    breakfast: FoodDiaryItem[];
    lunch: FoodDiaryItem[];
    snacks: FoodDiaryItem[];
    dinner: FoodDiaryItem[];
  };
}

async function authenticatedMobileFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const token = await authService.getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return apiFetch(endpoint, { ...options, headers }, { retryColdStart: true });
}

function computeDailySummary(meals: DailyFoodLog["meals"], calorieGoal = 2000): DailyFoodSummary {
  const allItems = [
    ...(meals.breakfast || []),
    ...(meals.lunch || []),
    ...(meals.snacks || []),
    ...(meals.dinner || []),
  ];

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  allItems.forEach((it) => {
    const qty = Number(it.quantity) || 1;
    totalCalories += (Number(it.calories) || 0) * qty;
    totalProtein += (Number(it.protein) || 0) * qty;
    totalCarbs += (Number(it.carbs) || 0) * qty;
    totalFat += (Number(it.fat) || 0) * qty;
  });

  totalCalories = Math.round(totalCalories);
  totalProtein = Math.round(totalProtein * 10) / 10;
  totalCarbs = Math.round(totalCarbs * 10) / 10;
  totalFat = Math.round(totalFat * 10) / 10;

  return {
    calorieGoal,
    totalCalories,
    remainingCalories: Math.max(0, calorieGoal - totalCalories),
    totalProtein,
    totalCarbs,
    totalFat,
  };
}

export const foodLogService = {
  /**
   * Fetch daily food log and summary for a given date (YYYY-MM-DD)
   */
  async getDailyLog(date: string = new Date().toISOString().slice(0, 10)): Promise<{
    success: boolean;
    data?: DailyFoodLog;
    message?: string;
  }> {
    try {
      const res = await authenticatedMobileFetch(
        `${API_ENDPOINTS.FOOD_LOG}?date=${encodeURIComponent(date)}`,
        { method: "GET" }
      );

      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          // Cache locally
          await storage.setItem(
            `${LOCAL_FOOD_LOG_PREFIX}${date}`,
            JSON.stringify(json.data)
          );
          return { success: true, data: json.data };
        }
      }
    } catch (err) {
      console.warn("[foodLogService] Remote fetch failed, falling back to local storage:", err);
    }

    // Local storage fallback
    try {
      const local = await storage.getItem(`${LOCAL_FOOD_LOG_PREFIX}${date}`);
      if (local) {
        return { success: true, data: JSON.parse(local) };
      }
    } catch {}

    // Default empty log
    const emptyLog: DailyFoodLog = {
      date,
      summary: {
        calorieGoal: 2000,
        totalCalories: 0,
        remainingCalories: 2000,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
      },
      meals: {
        breakfast: [],
        lunch: [],
        snacks: [],
        dinner: [],
      },
    };

    return { success: true, data: emptyLog };
  },

  /**
   * Add a food item into the diary
   */
  async addItem(date: string, item: FoodDiaryItem): Promise<{ success: boolean; data?: DailyFoodLog; message?: string }> {
    try {
      const res = await authenticatedMobileFetch(`${API_ENDPOINTS.FOOD_LOG}/item`, {
        method: "POST",
        body: JSON.stringify({ date, item }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          await storage.setItem(
            `${LOCAL_FOOD_LOG_PREFIX}${date}`,
            JSON.stringify(json.data)
          );
          return { success: true, data: json.data };
        }
      }
    } catch (err) {
      console.warn("[foodLogService] Remote add failed, updating local log:", err);
    }

    // Local fallback
    try {
      const local = await storage.getItem(`${LOCAL_FOOD_LOG_PREFIX}${date}`);
      let log: DailyFoodLog = local
        ? JSON.parse(local)
        : {
            date,
            summary: { calorieGoal: 2000, totalCalories: 0, remainingCalories: 2000, totalProtein: 0, totalCarbs: 0, totalFat: 0 },
            meals: { breakfast: [], lunch: [], snacks: [], dinner: [] },
          };

      const mealSlot = (item.mealType || "breakfast").toLowerCase() as keyof DailyFoodLog["meals"];
      if (!log.meals[mealSlot]) log.meals[mealSlot] = [];

      const newItem: FoodDiaryItem = {
        ...item,
        id: item.id || `local-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        loggedAt: new Date().toISOString(),
      };

      log.meals[mealSlot].push(newItem);
      log.summary = computeDailySummary(log.meals, log.summary.calorieGoal);

      await storage.setItem(`${LOCAL_FOOD_LOG_PREFIX}${date}`, JSON.stringify(log));
      return { success: true, data: log };
    } catch (err: any) {
      return { success: false, message: err?.message || "Failed to log item" };
    }
  },

  /**
   * Delete an item from the diary
   */
  async deleteItem(date: string, itemId: string): Promise<{ success: boolean; data?: DailyFoodLog; message?: string }> {
    try {
      const res = await authenticatedMobileFetch(
        `${API_ENDPOINTS.FOOD_LOG}/item/${encodeURIComponent(itemId)}?date=${encodeURIComponent(date)}`,
        { method: "DELETE" }
      );

      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          await storage.setItem(`${LOCAL_FOOD_LOG_PREFIX}${date}`, JSON.stringify(json.data));
          return { success: true, data: json.data };
        }
      }
    } catch (err) {
      console.warn("[foodLogService] Remote delete failed, updating local log:", err);
    }

    // Local fallback
    try {
      const local = await storage.getItem(`${LOCAL_FOOD_LOG_PREFIX}${date}`);
      if (local) {
        const log: DailyFoodLog = JSON.parse(local);
        (["breakfast", "lunch", "snacks", "dinner"] as (keyof DailyFoodLog["meals"])[]).forEach((slot) => {
          log.meals[slot] = log.meals[slot].filter((i) => i.id !== itemId && i._id !== itemId);
        });
        log.summary = computeDailySummary(log.meals, log.summary.calorieGoal);
        await storage.setItem(`${LOCAL_FOOD_LOG_PREFIX}${date}`, JSON.stringify(log));
        return { success: true, data: log };
      }
    } catch {}

    return { success: false, message: "Item could not be deleted" };
  },

  /**
   * Fetch weekly nutrition trends
   */
  async getTrends(days: number = 7): Promise<{
    success: boolean;
    data?: {
      trends: Array<{
        date: string;
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        targetCalories: number;
      }>;
      targets: {
        dailyCalories: number;
        proteinGrams?: number;
        carbsGrams?: number;
        fatGrams?: number;
      };
    };
    message?: string;
  }> {
    try {
      const res = await authenticatedMobileFetch(
        `${API_ENDPOINTS.FOOD_LOG}/trends?days=${encodeURIComponent(String(days))}`,
        { method: "GET" }
      );
      if (res.ok) {
        const json = await res.json();
        return { success: true, data: json?.data };
      }
      const err = await res.json().catch(() => null);
      return { success: false, message: err?.message || "Failed to load trends" };
    } catch (err: any) {
      return { success: false, message: err?.message || "Failed to load trends" };
    }
  },

  /**
   * AI Estimate nutrition for food dish name
   */
  async estimateNutrition(params: {
    foodName: string;
    servingSize?: string;
    brand?: string;
  }): Promise<any> {
    const res = await authenticatedMobileFetch(API_ENDPOINTS.AI_ESTIMATE_NUTRITION, {
      method: "POST",
      body: JSON.stringify(params),
    });
    if (res.ok) {
      return await res.json();
    }
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || "AI nutrition estimation failed");
  },
};

export default foodLogService;
