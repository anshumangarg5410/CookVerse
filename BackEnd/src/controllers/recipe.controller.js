import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { User, SavedRecipe, CustomRecipe, GeneratedRecipe } from "../models/index.js";
import RecipeService from "../services/recipe.service.js";
import AiRecipeService from "../services/aiRecipe.service.js";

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
    const [savedDocs, user] = await Promise.all([
      SavedRecipe.find({ userId }).select("recipeId").lean(),
      User.findById(userId).select("savedRecipes").lean(),
    ]);

    const savedIds = new Set([
      ...(savedDocs || []).map((r) => String(r.recipeId)),
      ...(user?.savedRecipes || []).map((r) => String(r.id || r.recipeId)),
    ]);

    const markRecipe = (r) => {
      const idStr = String(r.id || r.recipeId || "");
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
  const { category, cuisine, area, limit = 12, diet, dietaryPreference } = req.query;

  let dietaryPreferences = [];
  let exclusions = [];
  let favoriteCuisines = [];

  const requestedDiet = diet || dietaryPreference;

  // 1. If explicit diet query parameter is provided (session override)
  if (requestedDiet) {
    const clean = String(requestedDiet).trim();
    if (clean.toLowerCase() !== "all" && clean.toLowerCase() !== "none") {
      dietaryPreferences = [clean];
    }
  } else if (req.user && req.user.id) {
    // 2. Default to authenticated user's saved profile preferences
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

  // If user is authenticated, ensure exclusions and favorite cuisines are applied
  if (req.user && req.user.id && exclusions.length === 0) {
    const user = await User.findById(req.user.id).select("preferences");
    if (user?.preferences) {
      exclusions = [
        ...(user.preferences.dietaryExclusions || []),
        ...(user.preferences.allergies || []),
      ];
      if (favoriteCuisines.length === 0) {
        favoriteCuisines = user.preferences.favoriteCuisines || [];
      }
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
    activeDiet: dietaryPreferences[0] || "All",
  });
});

/**
 * Search recipes by name/keyword
 * GET /api/recipes/search
 */
export const searchRecipes = asyncHandler(async (req, res) => {
  const query = req.query.q || req.query.s || req.query.query || "";
  const { diet, dietaryPreference } = req.query;
  const clean = String(query).trim();

  if (!clean) {
    return ApiResponse.success(res, 200, "Empty query provided", {
      recipes: [],
      count: 0,
    });
  }

  let dietaryPreferences = [];
  let exclusions = [];

  const requestedDiet = diet || dietaryPreference;

  if (requestedDiet) {
    const cleanDiet = String(requestedDiet).trim();
    if (cleanDiet.toLowerCase() !== "all" && cleanDiet.toLowerCase() !== "none") {
      dietaryPreferences = [cleanDiet];
    }
  } else if (req.user && req.user.id) {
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
    activeDiet: dietaryPreferences[0] || "All",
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
    const customDoc = await CustomRecipe.findOne({
      userId: req.user.id,
      $or: [{ recipeId: String(id) }, { _id: mongoose.isValidObjectId(id) ? id : null }],
    }).lean();

    if (customDoc) {
      const isSaved = await SavedRecipe.exists({
        userId: req.user.id,
        recipeId: customDoc.recipeId,
      });
      return ApiResponse.success(res, 200, "Custom recipe retrieved successfully", {
        recipe: { ...customDoc, id: customDoc.recipeId, isSaved: Boolean(isSaved) },
      });
    }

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

/**
 * Retrieve user's AI generated recipes
 * GET /api/recipes/generated
 */
export const getGeneratedRecipes = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required to access generated recipes");
  }

  const [generatedDocs, user] = await Promise.all([
    GeneratedRecipe.find({ userId }).sort({ createdAt: -1 }).lean(),
    User.findById(userId).select("generatedRecipes").lean(),
  ]);

  const recipes = (generatedDocs && generatedDocs.length > 0)
    ? generatedDocs.map((r) => ({ ...r, id: r.recipeId }))
    : (user?.generatedRecipes || []);

  const enriched = await enrichWithUserStatus(recipes, userId);

  return ApiResponse.success(res, 200, "Generated recipes retrieved successfully", {
    recipes: enriched,
    count: enriched.length,
  });
});

/**
 * Generate personalized recipe from user ingredients (Preview mode, does not auto-save)
 * POST /api/recipes/generate
 */
export const generateRecipes = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required to generate recipes");
  }

  const {
    ingredients = [],
    ingredientMode = "strict",
    mealType = "Any",
    timeLimit = null,
    cookingTime,
    dietaryPreference,
    dietaryPreferences,
    customInstructions,
    prompt,
  } = req.body;

  // Validate ingredient input
  const cleanIngredients = Array.isArray(ingredients)
    ? ingredients.map((i) => String(i).trim()).filter(Boolean)
    : [];

  const hasPrompt = Boolean(prompt && prompt.trim());
  const hasCustom = Boolean(customInstructions && customInstructions.trim());

  if (cleanIngredients.length === 0 && !hasPrompt && !hasCustom) {
    throw ApiError.badRequest("Please select or enter at least one ingredient to generate recipes.");
  }

  let activeDiet = dietaryPreference;
  if (!activeDiet && Array.isArray(dietaryPreferences) && dietaryPreferences.length > 0) {
    activeDiet = dietaryPreferences[0];
  }

  if (!activeDiet) {
    const user = await User.findById(userId).select("preferences dietaryPreferences");
    if (user) {
      activeDiet =
        user.preferences?.dietaryPreference ||
        (Array.isArray(user.dietaryPreferences) && user.dietaryPreferences[0]) ||
        "";
    }
  }

  const result = await AiRecipeService.generateRecipe({
    ingredients: cleanIngredients,
    ingredientMode,
    dietaryPreference: activeDiet,
    mealType,
    cookingTime: cookingTime || timeLimit || 25,
    customInstructions,
    prompt,
  });

  if (result && result.canProduceRecipe === false) {
    return ApiResponse.success(res, 200, result.insufficientReason || "More ingredients required", {
      canProduceRecipe: false,
      insufficientReason: result.insufficientReason,
      suggestedIngredients: result.suggestedIngredients || [],
      recipe: null,
      recipes: [],
      ingredientMode: result.ingredientMode || ingredientMode,
      isSaved: false,
      count: 0,
    });
  }

  const recipe = result?.recipe || result;

  return ApiResponse.success(res, 201, "Recipe generated successfully", {
    canProduceRecipe: true,
    recipe,
    recipes: [recipe],
    ingredientMode: recipe?.ingredientMode || ingredientMode,
    isSaved: false,
    count: 1,
  });
});

/**
 * Remove a generated recipe
 * DELETE /api/recipes/generated/:id
 */
export const deleteGeneratedRecipe = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required");
  }

  const { id } = req.params;

  await GeneratedRecipe.deleteMany({
    userId,
    $or: [{ recipeId: String(id) }, { _id: mongoose.isValidObjectId(id) ? id : null }],
  });

  // Synchronize user doc for legacy compatibility
  const user = await User.findById(userId);
  if (user && Array.isArray(user.generatedRecipes)) {
    user.generatedRecipes = user.generatedRecipes.filter(
      (r) => String(r.id) !== String(id) && String(r.recipeId) !== String(id)
    );
    await user.save();
  }

  return ApiResponse.success(res, 200, "Recipe removed from generated list", {
    id,
  });
});
