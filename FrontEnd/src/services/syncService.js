import { API_ENDPOINTS } from "../config/constants.js";
import { apiFetch } from "./apiClient.js";
import { getAuthHeaders } from "./authService.js";
import {
  isGuestModeActive,
  getGuestSyncData,
  updateGuestShoppingList,
  addGuestShoppingItem,
  updateGuestShoppingItem,
  deleteGuestShoppingItem,
  toggleGuestSavedRecipe,
  deleteGuestSavedRecipe,
  updateGuestMealPlan,
  getGuestCustomRecipes,
  createGuestCustomRecipe,
} from "./guestDemoData.js";

/**
 * Fetch all synchronized user data
 */
export async function fetchSyncData() {
  if (isGuestModeActive()) {
    return getGuestSyncData();
  }

  try {
    const res = await apiFetch(
      API_ENDPOINTS.SYNC,
      {
        method: "GET",
        credentials: "include",
        headers: getAuthHeaders(),
      },
      { retryColdStart: true }
    );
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
  if (isGuestModeActive()) {
    return updateGuestShoppingList(items);
  }

  try {
    const res = await fetch(API_ENDPOINTS.SHOPPING_LIST, {
      method: "PUT",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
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
  if (isGuestModeActive()) {
    return addGuestShoppingItem({ name, category });
  }

  try {
    const res = await fetch(API_ENDPOINTS.SHOPPING_LIST, {
      method: "POST",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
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
  if (isGuestModeActive()) {
    return updateGuestShoppingItem(id, updates);
  }

  try {
    const res = await fetch(`${API_ENDPOINTS.SHOPPING_LIST}/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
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
  if (isGuestModeActive()) {
    return deleteGuestShoppingItem(id);
  }

  try {
    const res = await fetch(`${API_ENDPOINTS.SHOPPING_LIST}/${id}`, {
      method: "DELETE",
      credentials: "include",
      headers: getAuthHeaders(),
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
  if (isGuestModeActive()) {
    return toggleGuestSavedRecipe(recipe);
  }

  try {
    const res = await fetch(API_ENDPOINTS.SAVED_RECIPES, {
      method: "POST",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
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
  if (isGuestModeActive()) {
    return deleteGuestSavedRecipe(id);
  }

  try {
    const res = await fetch(`${API_ENDPOINTS.SAVED_RECIPES}/${id}`, {
      method: "DELETE",
      credentials: "include",
      headers: getAuthHeaders(),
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
  if (isGuestModeActive()) {
    return updateGuestMealPlan(mealPlan);
  }

  try {
    const res = await fetch(API_ENDPOINTS.MEAL_PLAN, {
      method: "PUT",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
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
  if (isGuestModeActive()) {
    return getGuestCustomRecipes();
  }

  try {
    const res = await fetch(API_ENDPOINTS.CUSTOM_RECIPES, {
      method: "GET",
      credentials: "include",
      headers: getAuthHeaders(),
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
  if (isGuestModeActive()) {
    return createGuestCustomRecipe(recipeData);
  }

  try {
    const res = await fetch(API_ENDPOINTS.CUSTOM_RECIPES, {
      method: "POST",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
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
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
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
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to delete recipe");
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Retrieve recipe collections
 */
export async function fetchCollections() {
  try {
    const res = await fetch(API_ENDPOINTS.COLLECTIONS, {
      method: "GET",
      credentials: "include",
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load collections");
    return { success: true, collections: data.data?.collections || [] };
  } catch (err) {
    return { success: false, message: err.message, collections: [] };
  }
}

/**
 * Add a new recipe collection
 */
export async function addCollection(name) {
  try {
    const res = await fetch(API_ENDPOINTS.COLLECTIONS, {
      method: "POST",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to add collection");
    return { success: true, collections: data.data?.collections || [] };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Remove a recipe collection
 */
export async function removeCollection(name) {
  try {
    const res = await fetch(`${API_ENDPOINTS.COLLECTIONS}/${encodeURIComponent(name)}`, {
      method: "DELETE",
      credentials: "include",
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to remove collection");
    return { success: true, collections: data.data?.collections || [] };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Import recipe from URL
 */
export async function importRecipe(url) {
  try {
    const res = await fetch(API_ENDPOINTS.IMPORT_RECIPE, {
      method: "POST",
      credentials: "include",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to import recipe");
    return { success: true, recipe: data.data?.recipe };
  } catch (err) {
    return { success: false, message: err.message };
  }
}
