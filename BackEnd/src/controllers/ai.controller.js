import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.model.js";
import AiRecipeService from "../services/aiRecipe.service.js";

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

  // Prevent duplicate saving: check if already exists by id or exact title
  const existingIdx = (user.savedRecipes || []).findIndex(
    (r) =>
      String(r.id) === String(recipe.id) ||
      (r.title && r.title.toLowerCase().trim() === recipe.title.toLowerCase().trim())
  );

  let savedEntry;
  if (existingIdx > -1) {
    savedEntry = user.savedRecipes[existingIdx];
  } else {
    savedEntry = {
      ...recipe,
      id: String(recipe.id),
      isAiGenerated: true,
      isSaved: true,
      savedAt: new Date(),
    };
    user.savedRecipes.unshift(savedEntry);
    user.markModified("savedRecipes");
    await user.save();
  }

  return ApiResponse.success(res, 201, "Recipe saved successfully to your cookbook", {
    isSaved: true,
    recipe: savedEntry,
    savedRecipesCount: user.savedRecipes.length,
  });
});
