import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { User, SavedRecipe, GeneratedRecipe } from "../models/index.js";
import AiRecipeService from "../services/aiRecipe.service.js";
import {
  estimateFoodNutrition,
  expandIngredientExclusion,
} from "../services/geminiNutritionService.js";

/**
 * Generates an AI recipe on demand from user preferences (preview only)
 * POST /api/ai/generate-recipe
 */
export const generateRecipe = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required to generate recipes");
  }

  const {
    ingredients = [],
    ingredientMode = "strict",
    dietaryPreference,
    dietaryPreferences,
    mealType = "Any",
    cookingTime,
    servings,
    customInstructions,
    prompt,
  } = req.body;

  let activeDiet = dietaryPreference;
  if (!activeDiet && Array.isArray(dietaryPreferences) && dietaryPreferences.length > 0) {
    activeDiet = dietaryPreferences[0];
  }

  // If no dietary preference passed explicitly, default to user profile preferences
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
    ingredients,
    ingredientMode,
    dietaryPreference: activeDiet,
    mealType,
    cookingTime,
    servings,
    customInstructions,
    prompt,
  });

  if (result && result.canProduceRecipe === false) {
    return ApiResponse.success(res, 200, result.insufficientReason || "More ingredients required", {
      canProduceRecipe: false,
      insufficientReason: result.insufficientReason,
      suggestedIngredients: result.suggestedIngredients || [],
      recipe: null,
      ingredientMode: result.ingredientMode || ingredientMode,
      isSaved: false,
    });
  }

  const recipe = result?.recipe || result;

  return ApiResponse.success(res, 200, "Recipe generated successfully", {
    canProduceRecipe: true,
    recipe,
    ingredientMode: recipe?.ingredientMode || ingredientMode,
    isSaved: false,
  });
});

/**
 * Saves an AI-generated recipe to the authenticated user's saved recipes in MongoDB
 * POST /api/ai/save-recipe
 */
export const saveRecipe = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required to save recipes");
  }

  const { recipe } = req.body;
  if (!recipe || !recipe.id || !recipe.title) {
    throw ApiError.badRequest("Valid recipe object with id and title is required");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const recipeId = String(recipe.recipeId || recipe.id);
  const title = (recipe.title || recipe.name || "AI Recipe").trim();
  const isDbConnected = mongoose.connection.readyState === 1;

  let savedEntry = {
    ...recipe,
    id: recipeId,
    isAiGenerated: true,
    isSaved: true,
    savedAt: new Date(),
  };

  if (isDbConnected) {
    // Save or update in SavedRecipe collection
    const existingSaved = await SavedRecipe.findOne({
      userId,
      $or: [{ recipeId }, { title }],
    });

    if (existingSaved) {
      savedEntry = {
        ...existingSaved.toObject(),
        id: existingSaved.recipeId,
      };
    } else {
      const newSavedDoc = await SavedRecipe.create({
        userId,
        recipeId,
        title,
        name: title,
        description: recipe.description || "",
        imageUrl: recipe.imageUrl || recipe.image || recipe.thumbnail || "",
        image: recipe.image || recipe.imageUrl || recipe.thumbnail || "",
        thumbnail: recipe.thumbnail || recipe.imageUrl || recipe.image || "",
        category: recipe.category || "General",
        cuisine: recipe.cuisine || "Global",
        cookingTime: recipe.cookingTime || (recipe.cookingTimeMinutes ? `${recipe.cookingTimeMinutes} mins` : "20 mins"),
        cookTimeMinutes: Number(recipe.cookingTimeMinutes) || 20,
        preparationTime: recipe.preparationTime || (recipe.preparationTimeMinutes ? `${recipe.preparationTimeMinutes} mins` : "10 mins"),
        prepTimeMinutes: Number(recipe.preparationTimeMinutes) || 10,
        servings: Number(recipe.servings) || 2,
        calories: Number(recipe.calories) || Number(recipe.nutritionPerServing?.calories) || null,
        protein: Number(recipe.protein) || Number(recipe.nutritionPerServing?.proteinGrams) || null,
        carbohydrates: Number(recipe.carbs) || Number(recipe.nutritionPerServing?.carbohydratesGrams) || null,
        fat: Number(recipe.fat) || Number(recipe.nutritionPerServing?.fatGrams) || null,
        dietaryTags: Array.isArray(recipe.dietaryTags) ? recipe.dietaryTags : [],
        tags: Array.isArray(recipe.tags) ? recipe.tags : [],
        ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
        instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
        isFavorite: true,
        isSaved: true,
        isAiGenerated: true,
        rawRecipe: recipe,
        savedAt: new Date(),
      });

      savedEntry = {
        ...newSavedDoc.toObject(),
        id: newSavedDoc.recipeId,
      };

      await GeneratedRecipe.updateOne(
        { userId, recipeId },
        { $set: { isSaved: true } }
      ).catch(() => {});
    }
  }

  // Synchronize user doc
  if (user) {
    if (!Array.isArray(user.savedRecipes)) user.savedRecipes = [];
    const idx = user.savedRecipes.findIndex((r) => String(r.id) === recipeId || r.title === title);
    if (idx === -1) {
      user.savedRecipes.unshift(savedEntry);
      if (typeof user.markModified === "function") user.markModified("savedRecipes");
      if (typeof user.save === "function") await user.save();
    }
  }

  const savedRecipesCount = isDbConnected
    ? await SavedRecipe.countDocuments({ userId })
    : (user?.savedRecipes?.length || 1);

  return ApiResponse.success(res, 201, "Recipe saved successfully to your cookbook", {
    isSaved: true,
    recipe: savedEntry,
    savedRecipesCount,
  });
});

/**
 * Estimates nutritional values for a manual food entry using AI
 * POST /api/ai/estimate-nutrition
 */
export const estimateNutrition = asyncHandler(async (req, res) => {
  const { foodName, servingSize, brand } = req.body;
  const result = await estimateFoodNutrition({ foodName, servingSize, brand });

  return ApiResponse.success(
    res,
    200,
    "Nutritional breakdown estimated successfully",
    result
  );
});

/**
 * Expands an ingredient into all its chemical/hidden forms using AI
 * POST /api/ai/expand-exclusions
 */
export const expandExclusions = asyncHandler(async (req, res) => {
  const { ingredient } = req.body;
  if (!ingredient || !ingredient.trim()) {
    throw ApiError.badRequest("Ingredient parameter is required.");
  }

  const aliases = await expandIngredientExclusion(ingredient.trim());
  return ApiResponse.success(res, 200, "Ingredient exclusion expanded via AI", {
    name: ingredient.trim(),
    aliases,
  });
});
