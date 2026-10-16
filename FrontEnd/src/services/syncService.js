import { API_ENDPOINTS } from "../config/constants.js";

/**
 * Fetch all synchronized user data
 */
export async function fetchSyncData() {
  try {
    const res = await fetch(API_ENDPOINTS.SYNC, {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load sync data");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Update full shopping list on the backend
 */
export async function syncShoppingList(items) {
  try {
    const res = await fetch(API_ENDPOINTS.SHOPPING_LIST, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to save shopping list");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Add a single grocery item to shopping list
 */
export async function addShoppingItem({ name, category }) {
  try {
    const res = await fetch(API_ENDPOINTS.SHOPPING_LIST, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to add item");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Toggle or update an item in the shopping list
 */
export async function updateShoppingItem(id, updates) {
  try {
    const res = await fetch(`${API_ENDPOINTS.SHOPPING_LIST}/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to update item");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Delete an item from the shopping list
 */
export async function deleteShoppingItem(id) {
  try {
    const res = await fetch(`${API_ENDPOINTS.SHOPPING_LIST}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to delete item");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Toggle a recipe in saved favorites
 */
export async function toggleSavedRecipe(recipe) {
  try {
    const res = await fetch(API_ENDPOINTS.SAVED_RECIPES, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipe }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to toggle recipe save");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Remove a recipe from saved favorites
 */
export async function deleteSavedRecipe(id) {
  try {
    const res = await fetch(`${API_ENDPOINTS.SAVED_RECIPES}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to remove recipe");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Update weekly meal plan
 */
export async function syncMealPlan(mealPlan) {
  try {
    const res = await fetch(API_ENDPOINTS.MEAL_PLAN, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mealPlan }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to update meal plan");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Retrieve user custom recipes
 */
export async function getCustomRecipes() {
  try {
    const res = await fetch(API_ENDPOINTS.CUSTOM_RECIPES, {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load custom recipes");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Create a new custom recipe
 */
export async function createCustomRecipe(recipeData) {
  try {
    const res = await fetch(API_ENDPOINTS.CUSTOM_RECIPES, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(recipeData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to create recipe");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Update an existing custom recipe
 */
export async function updateCustomRecipe(id, updates) {
  try {
    const res = await fetch(`${API_ENDPOINTS.CUSTOM_RECIPES}/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to update recipe");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Delete a custom recipe
 */
export async function deleteCustomRecipe(id) {
  try {
    const res = await fetch(`${API_ENDPOINTS.CUSTOM_RECIPES}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to delete recipe");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

