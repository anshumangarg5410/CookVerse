import { API_ENDPOINTS } from "../config/constants.js";
import { apiFetch } from "./apiClient.js";
import {
  isGuestModeActive,
  generateGuestDemoRecipe,
  toggleGuestSavedRecipe,
  DEMO_RECIPES,
} from "./guestDemoData.js";

/**
 * Generate a personalized AI recipe on demand (unpersisted preview)
 * @param {Object} payload
 * @param {string[]} [payload.ingredients]
 * @param {string} [payload.dietaryPreference]
 * @param {string} [payload.mealType]
 * @param {number} [payload.cookingTime]
 * @param {number} [payload.servings]
 * @param {string} [payload.customInstructions]
 * @param {string} [payload.prompt]
 */
export async function generateAiRecipe(payload) {
  try {
    const endpoint = API_ENDPOINTS.AI_GENERATE_RECIPE || API_ENDPOINTS.GENERATE_RECIPES;
    const res = await apiFetch(endpoint, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Recipe generation failed");
    }

    const recipe = data.data?.recipe || (data.data?.recipes && data.data.recipes[0]);
    return {
      success: true,
      recipe: recipe || null,
      canProduceRecipe: data.data?.canProduceRecipe !== false,
      insufficientReason: data.data?.insufficientReason || null,
      suggestedIngredients: data.data?.suggestedIngredients || [],
      ingredientMode: data.data?.ingredientMode || payload.ingredientMode || "strict",
      isSaved: Boolean(data.data?.isSaved),
    };
  } catch (err) {
    // If user is in guest mode or offline, fallback to the intelligent offline demo recipe engine
    if (isGuestModeActive()) {
      const demoRecipe = generateGuestDemoRecipe(payload);
      return {
        success: true,
        recipe: demoRecipe,
        canProduceRecipe: true,
        isDemoSimulation: true,
        isSaved: false,
      };
    }

    return {
      success: false,
      message: err.message || "Failed to generate AI recipe",
    };
  }
}

/**
 * Explicitly save an AI-generated recipe into MongoDB collection
 * @param {Object} recipe
 */
export async function saveGeneratedRecipe(recipe) {
  if (isGuestModeActive()) {
    toggleGuestSavedRecipe(recipe);
    return {
      success: true,
      recipe: { ...recipe, isSaved: true },
      isSaved: true,
    };
  }

  try {
    const endpoint = API_ENDPOINTS.AI_SAVE_RECIPE;
    const res = await apiFetch(endpoint, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipe }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to save recipe");
    }

    return {
      success: true,
      recipe: data.data?.recipe,
      isSaved: true,
    };
  } catch (err) {
    return {
      success: false,
      message: err.message || "Failed to save recipe",
    };
  }
}

/**
 * Fetch all AI generated recipes for the authenticated user
 */
export async function fetchGeneratedRecipes() {
  if (isGuestModeActive()) {
    return { success: true, recipes: DEMO_RECIPES };
  }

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
 * Generate recipes from selected / custom ingredients (legacy wrapper)
 */
export async function generateAiRecipes({
  ingredients = [],
  mealType = "Any",
  timeLimit = null,
  dietaryPreference,
  customInstructions,
}) {
  return generateAiRecipe({
    ingredients,
    mealType,
    cookingTime: timeLimit,
    dietaryPreference,
    customInstructions,
  });
}

/**
 * Delete a generated recipe
 */
export async function deleteGeneratedRecipe(id) {
  try {
    const res = await apiFetch(`${API_ENDPOINTS.GENERATED_RECIPES}/${id}`, {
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
