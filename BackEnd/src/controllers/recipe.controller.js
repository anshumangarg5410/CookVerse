import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.model.js";
import RecipeService from "../services/recipe.service.js";

/**
 * Enriches recipes with the current user's isSaved status
 */
async function enrichWithUserStatus(recipes, userId) {
  if (!recipes) return recipes;
  if (!userId) {
    const defaultUnsaved = (r) => ({ ...r, isSaved: false });
    return Array.isArray(recipes) ? recipes.map(defaultUnsaved) : defaultUnsaved(recipes);
  }

  try {
    const user = await User.findById(userId).select("savedRecipes customRecipes");
    if (!user) return recipes;

    const savedIds = new Set((user.savedRecipes || []).map((r) => String(r.id)));
    const markRecipe = (r) => {
      const idStr = String(r.id);
      const mealIdStr = String(r.mealId || "");
      const isSaved =
        savedIds.has(idStr) ||
        savedIds.has(mealIdStr) ||
        savedIds.has(`mealdb_${mealIdStr}`);
      return { ...r, isSaved };
    };

    return Array.isArray(recipes) ? recipes.map(markRecipe) : markRecipe(recipes);
  } catch {
    return recipes;
  }
}

/**
 * Discover recipes matching category, cuisine, or personalized dietary rules
 * GET /api/recipes
 */
export const discoverRecipes = asyncHandler(async (req, res) => {
  const { category, cuisine, area, limit = 12 } = req.query;

  let dietaryPreferences = [];
  let exclusions = [];
  let favoriteCuisines = [];

  // If user is authenticated, derive preferences unless overridden
  if (req.user && req.user.id) {
    const user = await User.findById(req.user.id).select("preferences dietaryPreferences");
    if (user) {
      if (user.preferences?.dietaryPreference) {
        dietaryPreferences = [user.preferences.dietaryPreference];
      } else if (user.dietaryPreferences?.length > 0) {
        dietaryPreferences = user.dietaryPreferences;
      }
      exclusions = [
        ...(user.preferences?.dietaryExclusions || []),
        ...(user.preferences?.allergies || []),
      ];
      favoriteCuisines = user.preferences?.favoriteCuisines || [];
    }
  }

  const recipes = await RecipeService.discover({
    category,
    cuisine: cuisine || area,
    limit: parseInt(limit, 10) || 12,
    dietaryPreferences,
    exclusions,
    favoriteCuisines,
  });

  const enriched = await enrichWithUserStatus(recipes, req.user?.id);

  return ApiResponse.success(res, 200, "Recipes retrieved successfully", {
    recipes: enriched,
    count: enriched.length,
  });
});

/**
 * Search recipes by name/keyword
 * GET /api/recipes/search
 */
export const searchRecipes = asyncHandler(async (req, res) => {
  const query = req.query.q || req.query.s || req.query.query || "";
  const clean = String(query).trim();

  if (!clean) {
    return ApiResponse.success(res, 200, "Empty query provided", {
      recipes: [],
      count: 0,
    });
  }

  let dietaryPreferences = [];
  let exclusions = [];

  if (req.user && req.user.id) {
    const user = await User.findById(req.user.id).select("preferences dietaryPreferences");
    if (user) {
      if (user.preferences?.dietaryPreference) {
        dietaryPreferences = [user.preferences.dietaryPreference];
      } else if (user.dietaryPreferences?.length > 0) {
        dietaryPreferences = user.dietaryPreferences;
      }
      exclusions = [
        ...(user.preferences?.dietaryExclusions || []),
        ...(user.preferences?.allergies || []),
      ];
    }
  }

  const recipes = await RecipeService.search(clean, {
    dietaryPreferences,
    exclusions,
  });

  const enriched = await enrichWithUserStatus(recipes, req.user?.id);

  return ApiResponse.success(res, 200, "Search results retrieved successfully", {
    recipes: enriched,
    count: enriched.length,
    query: clean,
  });
});

/**
 * Retrieve recipe details by meal ID
 * GET /api/recipes/:id
 */
export const getRecipeById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    throw ApiError.badRequest("Recipe ID is required");
  }

  // 1. Check if it's a custom recipe created by the authenticated user
  if (req.user && req.user.id) {
    const user = await User.findById(req.user.id).select("customRecipes savedRecipes");
    if (user && user.customRecipes) {
      const customMatch = user.customRecipes.find((r) => String(r.id) === String(id));
      if (customMatch) {
        const isSaved = (user.savedRecipes || []).some((r) => String(r.id) === String(id));
        return ApiResponse.success(res, 200, "Custom recipe retrieved successfully", {
          recipe: { ...customMatch, isSaved },
        });
      }
    }
  }

  // 2. Lookup in TheMealDB
  const recipe = await RecipeService.getById(id);
  if (!recipe) {
    throw ApiError.notFound(`Recipe with ID '${id}' was not found`);
  }

  const enriched = await enrichWithUserStatus(recipe, req.user?.id);

  return ApiResponse.success(res, 200, "Recipe details retrieved successfully", {
    recipe: enriched,
  });
});

/**
 * List available recipe categories
 * GET /api/recipes/categories
 */
export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await RecipeService.getCategories();
  return ApiResponse.success(res, 200, "Categories retrieved successfully", {
    categories,
    count: categories.length,
  });
});

/**
 * List available cuisine areas
 * GET /api/recipes/cuisines
 */
export const getCuisines = asyncHandler(async (_req, res) => {
  const cuisines = await RecipeService.getCuisines();
  return ApiResponse.success(res, 200, "Cuisines retrieved successfully", {
    cuisines,
    count: cuisines.length,
  });
});

/**
 * Retrieve a random or featured recipe
 * GET /api/recipes/random
 */
export const getRandomRecipe = asyncHandler(async (req, res) => {
  const recipe = await RecipeService.getRandom();
  if (!recipe) {
    throw ApiError.notFound("Could not retrieve a random recipe");
  }

  const enriched = await enrichWithUserStatus(recipe, req.user?.id);

  return ApiResponse.success(res, 200, "Random recipe retrieved successfully", {
    recipe: enriched,
  });
});
