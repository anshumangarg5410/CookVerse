import { API_ENDPOINTS } from "../config/constants.js";
import { apiFetch } from "./apiClient.js";

/**
 * Fetch all AI generated recipes for the authenticated user
 */
export async function fetchGeneratedRecipes() {
  try {
    const res = await apiFetch(
      API_ENDPOINTS.GENERATED_RECIPES,
      {
        method: "GET",
        credentials: "include",
      },
      { retryColdStart: true }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to load AI recipes");
    }
    return { success: true, recipes: data.data?.recipes || [] };
  } catch (err) {
    return { success: false, message: err.message, recipes: [] };
  }
}

/**
 * Generate recipes from selected / custom ingredients
 */
export async function generateAiRecipes({ ingredients = [], mealType = "Any", timeLimit = null }) {
  try {
    const res = await fetch(API_ENDPOINTS.GENERATE_RECIPES, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredients, mealType, timeLimit }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Recipe generation failed");
    }
    return {
      success: true,
      recipes: data.data?.recipes || [],
      allRecipes: data.data?.allRecipes || [],
    };
  } catch (err) {
    return { success: false, message: err.message };
  }
}

/**
 * Delete a generated recipe
 */
export async function deleteGeneratedRecipe(id) {
  try {
    const res = await fetch(`${API_ENDPOINTS.GENERATED_RECIPES}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to delete recipe");
    }
    return { success: true };
  } catch (err) {
    return { success: false, message: err.message };
  }
}
