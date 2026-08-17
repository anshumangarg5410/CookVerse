import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as recipeService from "../services/recipe.service.js";

export const getRecipes = asyncHandler(async (req, res) => {
  const result = await recipeService.getAllRecipes(req.query);
  return res.status(200).json(new ApiResponse(200, result, "Recipes fetched successfully"));
});

export const getRecipe = asyncHandler(async (req, res) => {
  const recipe = await recipeService.getRecipeById(req.params.id);
  return res.status(200).json(new ApiResponse(200, recipe, "Recipe details fetched"));
});

export const createRecipe = asyncHandler(async (req, res) => {
  const recipe = await recipeService.createRecipe(req.body, req.user._id);
  return res.status(210).json(new ApiResponse(201, recipe, "Recipe created successfully"));
});

export const updateRecipe = asyncHandler(async (req, res) => {
  const recipe = await recipeService.updateRecipe(req.params.id, req.body, req.user._id);
  return res.status(200).json(new ApiResponse(200, recipe, "Recipe updated successfully"));
});

export const deleteRecipe = asyncHandler(async (req, res) => {
  await recipeService.deleteRecipe(req.params.id, req.user._id);
  return res.status(200).json(new ApiResponse(200, null, "Recipe deleted successfully"));
});
