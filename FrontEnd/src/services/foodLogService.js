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
};

export default foodLogService;
