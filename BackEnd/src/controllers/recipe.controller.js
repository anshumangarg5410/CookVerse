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

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const recipes = Array.isArray(user.generatedRecipes) ? user.generatedRecipes : [];
  const enriched = await enrichWithUserStatus(recipes, userId);

  return ApiResponse.success(res, 200, "Generated recipes retrieved successfully", {
    recipes: enriched,
    count: enriched.length,
  });
});

/**
 * Generate personalized recipes from user ingredients
 * POST /api/recipes/generate
 */
export const generateRecipes = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required to generate recipes");
  }

  const { ingredients = [], mealType = "Any", timeLimit = null } = req.body;

  // Validate ingredient input
  const cleanIngredients = Array.isArray(ingredients)
    ? ingredients.map((i) => String(i).trim()).filter(Boolean)
    : [];

  if (cleanIngredients.length === 0) {
    throw ApiError.badRequest("Please select or enter at least one ingredient to generate recipes.");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  // User dietary constraints
  const userDiet = user.preferences?.dietaryPreference || (user.dietaryPreferences?.[0] || "");
  const userAllergies = user.preferences?.allergies || [];

  // Check if AI service is configured
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw ApiError.serviceUnavailable(
      "AI Recipe Generation requires GEMINI_API_KEY in server environment. Please configure your API key to enable live AI recipe generation."
    );
  }

  const prompt = `You are a culinary chef AI for the CookVerse app.
Generate 2 realistic, creative, and delicious recipes using some or all of these ingredients: ${cleanIngredients.join(", ")}.
Dietary constraints: ${userDiet || "None"}. Allergies: ${userAllergies.length > 0 ? userAllergies.join(", ") : "None"}. Meal category: ${mealType}.
Return ONLY a valid JSON array of recipe objects with no additional markdown formatting.
Each object must have:
- title: string
- description: string
- cookTime: string (e.g. "20 mins")
- prepTime: string (e.g. "10 mins")
- servings: number
- calories: number
- protein: number (in grams)
- carbs: number (in grams)
- fat: number (in grams)
- dietaryTags: array of strings
- tags: array of strings
- mealType: string
- difficulty: "Easy" | "Medium" | "Hard"
- ingredients: array of { "name": string, "measure": string }
- instructions: array of { "stepNumber": number, "instruction": string }`;

  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errBody = await response.text();
      console.error("[Gemini AI Error]", response.status, errBody);
      throw ApiError.internal("AI service temporarily unavailable. Please try again later.");
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    let parsedRecipes = [];
    try {
      parsedRecipes = JSON.parse(rawText);
    } catch {
      throw ApiError.internal("Failed to parse AI recipe response. Please try again.");
    }

    if (!Array.isArray(parsedRecipes) || parsedRecipes.length === 0) {
      throw ApiError.badRequest("No suitable recipes could be crafted from the provided ingredients.");
    }

    const timestamp = Date.now();
    const generatedList = parsedRecipes.map((r, idx) => ({
      ...r,
      id: `ai_${timestamp}_${idx + 1}`,
      name: r.title,
      imageUrl: "/assets/ai-recipes/dish_tomato_pasta.png",
      image: "/assets/ai-recipes/dish_tomato_pasta.png",
      thumbnail: "/assets/ai-recipes/dish_tomato_pasta.png",
      isAiGenerated: true,
      createdAt: new Date().toISOString(),
    }));

    // Prepend to user's saved list, maintaining existing recipes
    const existing = Array.isArray(user.generatedRecipes) ? user.generatedRecipes : [];
    user.generatedRecipes = [...generatedList, ...existing].slice(0, 50);
    await user.save();

    const enrichedNew = await enrichWithUserStatus(generatedList, userId);
    const enrichedAll = await enrichWithUserStatus(user.generatedRecipes, userId);

    return ApiResponse.success(res, 201, "Recipes generated successfully", {
      recipes: enrichedNew,
      allRecipes: enrichedAll,
      count: enrichedNew.length,
    });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === "AbortError") {
      throw ApiError.internal("AI recipe service timed out. Please try again with simpler ingredients.");
    }
    console.error("[generateRecipes Error]", err);
    throw ApiError.internal("Failed to communicate with AI recipe service: " + err.message);
  }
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
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  user.generatedRecipes = (user.generatedRecipes || []).filter(
    (r) => String(r.id) !== String(id)
  );
  await user.save();

  return ApiResponse.success(res, 200, "Recipe removed from generated list", {
    id,
  });
});
