import { API_ENDPOINTS } from "../config/constants.js";
import { apiFetch } from "./apiClient.js";
import {
  isGuestModeActive,
  getGuestFoodLog,
  addGuestFoodLogItem,
  updateGuestFoodLogItem,
  deleteGuestFoodLogItem,
} from "./guestDemoData.js";

/**
 * Service managing user daily food logs and calorie counts in the frontend
 */
export const foodLogService = {
  /**
   * Fetch daily food log and summary for a given date (YYYY-MM-DD)
   */
  async getDailyLog(date = new Date().toISOString().slice(0, 10)) {
    if (isGuestModeActive()) {
      return getGuestFoodLog(date);
    }

    try {
      const res = await apiFetch(
        `${API_ENDPOINTS.FOOD_LOG}?date=${encodeURIComponent(date)}`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        },
        { retryColdStart: true }
      );

      const json = await res.json();
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          message: json.message || "Failed to retrieve food log.",
        };
      }

      return {
        success: true,
        data: json.data,
      };
    } catch (err) {
      console.warn("API food log fetch error, falling back to guest log:", err);
      return getGuestFoodLog(date);
    }
  },

  /**
   * Add a new item into the food diary
   */
  async addItem(date, item) {
    if (isGuestModeActive()) {
      return addGuestFoodLogItem(date, item);
    }

    try {
      const res = await apiFetch(
        `${API_ENDPOINTS.FOOD_LOG}/item`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ date, item }),
        }
      );

      const json = await res.json();
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          message: json.message || "Failed to log food item.",
        };
      }

      return {
        success: true,
        data: json.data,
      };
    } catch (err) {
      console.warn("API add food log error, falling back to guest:", err);
      return addGuestFoodLogItem(date, item);
    }
  },

  /**
   * Update an existing diary entry
   */
  async updateItem(date, itemId, updateData) {
    if (isGuestModeActive()) {
      return updateGuestFoodLogItem(date, itemId, updateData);
    }

    try {
      const res = await apiFetch(
        `${API_ENDPOINTS.FOOD_LOG}/item/${encodeURIComponent(itemId)}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ date, ...updateData }),
        }
      );

      const json = await res.json();
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          message: json.message || "Failed to update food item.",
        };
      }

      return {
        success: true,
        data: json.data,
      };
    } catch (err) {
      console.warn("API update food log error, falling back to guest:", err);
      return updateGuestFoodLogItem(date, itemId, updateData);
    }
  },

  /**
   * Delete an entry from diary
   */
  async deleteItem(date, itemId) {
    if (isGuestModeActive()) {
      return deleteGuestFoodLogItem(date, itemId);
    }

    try {
      const res = await apiFetch(
        `${API_ENDPOINTS.FOOD_LOG}/item/${encodeURIComponent(itemId)}?date=${encodeURIComponent(date)}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: { Accept: "application/json" },
        }
      );

      const json = await res.json();
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          message: json.message || "Failed to remove food item.",
        };
      }

      return {
        success: true,
        data: json.data,
      };
    } catch (err) {
      console.warn("API delete food log error, falling back to guest:", err);
      return deleteGuestFoodLogItem(date, itemId);
    }
  },

  /**
   * Get 7-day trend history
   */
  async getTrends(days = 7) {
    if (isGuestModeActive()) {
      return {
        success: true,
        data: {
          trends: [],
          targets: { dailyCalories: 2000, proteinGrams: 130 },
        },
      };
    }

    try {
      const res = await apiFetch(
        `${API_ENDPOINTS.FOOD_LOG}/trends?days=${encodeURIComponent(days)}`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        }
      );

      const json = await res.json();
      if (!res.ok) {
        return { success: false, message: json.message };
      }
      return { success: true, data: json.data };
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  /**
   * AI-powered nutrition estimation for manual food entry
   */
  async estimateNutrition({ foodName, servingSize = "1 serving", brand = "" }) {
    if (!foodName || !foodName.trim()) {
      return {
        success: false,
        message: "Please enter a food or dish name first.",
      };
    }

    // Client-side fallback estimator for guest mode or offline
    const getLocalEstimate = (name) => {
      const lower = name.toLowerCase();
      if (lower.includes("egg")) return { calories: 155, protein: 13, carbs: 1.1, fat: 11, healthVerdict: "healthy", notes: "Rich in complete protein and essential nutrients" };
      if (lower.includes("oat") || lower.includes("oatmeal")) return { calories: 160, protein: 6, carbs: 28, fat: 3, healthVerdict: "healthy", notes: "High dietary fiber for steady morning energy" };
      if (lower.includes("chicken")) return { calories: 230, protein: 32, carbs: 0, fat: 5, healthVerdict: "healthy", notes: "High lean protein source with zero carbs" };
      if (lower.includes("rice")) return { calories: 215, protein: 4.5, carbs: 45, fat: 2, healthVerdict: "neutral", notes: "Sustained carbohydrate energy" };
      if (lower.includes("salad")) return { calories: 120, protein: 3.5, carbs: 12, fat: 7, healthVerdict: "healthy", notes: "Low-calorie, vitamin-rich meal" };
      if (lower.includes("burger")) return { calories: 450, protein: 22, carbs: 40, fat: 22, healthVerdict: "caution", notes: "Calorie-dense with high fat content" };
      if (lower.includes("pizza")) return { calories: 290, protein: 12, carbs: 34, fat: 12, healthVerdict: "caution", notes: "Moderate sodium and carbohydrates" };
      if (lower.includes("paneer")) return { calories: 290, protein: 15, carbs: 8, fat: 22, healthVerdict: "healthy", notes: "Excellent vegetarian protein and calcium source" };
      return { calories: 220, protein: 9, carbs: 28, fat: 8, healthVerdict: "healthy", notes: "Estimated average nutrition for 1 serving" };
    };

    if (isGuestModeActive()) {
      return {
        success: true,
        data: getLocalEstimate(foodName),
      };
    }

    try {
      const res = await apiFetch(
        API_ENDPOINTS.AI_ESTIMATE_NUTRITION,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ foodName, servingSize, brand }),
        },
        { retryColdStart: true }
      );

      const json = await res.json();
      if (res.ok && json.success && json.data) {
        return {
          success: true,
          data: json.data,
        };
      }

      // Fallback if AI server response is unsuccessful
      return {
        success: true,
        data: getLocalEstimate(foodName),
      };
    } catch (err) {
      console.warn("AI nutrition estimation API error, using smart fallback:", err);
      return {
        success: true,
        data: getLocalEstimate(foodName),
      };
    }
  },
};

export default foodLogService;
