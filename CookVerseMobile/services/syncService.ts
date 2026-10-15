import { API_ENDPOINTS, API_BASE_URL, FALLBACK_API_BASE_URL } from "../constants/api";
import { authService } from "./authService";

async function mobileFetch(endpoint: string, options: RequestInit): Promise<Response> {
  const token = await authService.getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const finalOptions: RequestInit = {
    ...options,
    headers,
  };

  try {
    return await fetch(endpoint, finalOptions);
  } catch (err) {
    if (FALLBACK_API_BASE_URL && API_BASE_URL !== FALLBACK_API_BASE_URL && endpoint.includes(API_BASE_URL)) {
      const fallbackUrl = endpoint.replace(API_BASE_URL, FALLBACK_API_BASE_URL);
      return await fetch(fallbackUrl, finalOptions);
    }
    throw err;
  }
}

export const syncService = {
  /**
   * Fetch all synchronized user data
   */
  async fetchSyncData() {
    try {
      const res = await mobileFetch(API_ENDPOINTS.SYNC, { method: "GET" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load sync data");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Update full shopping list
   */
  async syncShoppingList(items: any[]) {
    try {
      const res = await mobileFetch(API_ENDPOINTS.SHOPPING_LIST, {
        method: "PUT",
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update shopping list");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Add a single item to shopping list
   */
  async addShoppingItem(name: string, category: string) {
    try {
      const res = await mobileFetch(API_ENDPOINTS.SHOPPING_LIST, {
        method: "POST",
        body: JSON.stringify({ name, category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add item");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Update or toggle shopping item
   */
  async updateShoppingItem(id: string, updates: { checked?: boolean; name?: string; category?: string }) {
    try {
      const res = await mobileFetch(`${API_ENDPOINTS.SHOPPING_LIST}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update item");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Delete shopping item
   */
  async deleteShoppingItem(id: string) {
    try {
      const res = await mobileFetch(`${API_ENDPOINTS.SHOPPING_LIST}/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete item");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Toggle saved recipe
   */
  async toggleSavedRecipe(recipe: any) {
    try {
      const res = await mobileFetch(API_ENDPOINTS.SAVED_RECIPES, {
        method: "POST",
        body: JSON.stringify({ recipe }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to toggle recipe");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Delete saved recipe
   */
  async deleteSavedRecipe(id: string) {
    try {
      const res = await mobileFetch(`${API_ENDPOINTS.SAVED_RECIPES}/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to remove recipe");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Create custom recipe
   */
  async createCustomRecipe(recipeData: any) {
    try {
      const res = await mobileFetch(API_ENDPOINTS.CUSTOM_RECIPES, {
        method: "POST",
        body: JSON.stringify(recipeData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create recipe");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Update custom recipe
   */
  async updateCustomRecipe(id: string, updates: any) {
    try {
      const res = await mobileFetch(`${API_ENDPOINTS.CUSTOM_RECIPES}/${id}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update recipe");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Delete custom recipe
   */
  async deleteCustomRecipe(id: string) {
    try {
      const res = await mobileFetch(`${API_ENDPOINTS.CUSTOM_RECIPES}/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete recipe");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Update meal plan
   */
  async syncMealPlan(mealPlan: any) {
    try {
      const res = await mobileFetch(API_ENDPOINTS.MEAL_PLAN, {
        method: "PUT",
        body: JSON.stringify({ mealPlan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update meal plan");
      return { success: true, data: data.data };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },
};

export default syncService;
