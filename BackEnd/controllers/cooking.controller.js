import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as cookingService from "../services/cooking.service.js";

export const startSession = asyncHandler(async (req, res) => {
  const { recipeId, recipeTitle } = req.body;
  const session = await cookingService.startCookingSession(req.user._id, recipeId, recipeTitle);
  return res.status(201).json(new ApiResponse(201, session, "Cooking session started"));
});

export const updateStep = asyncHandler(async (req, res) => {
  const { stepNumber } = req.body;
  const session = await cookingService.updateCookingStep(req.user._id, req.params.id, stepNumber);
  return res.status(200).json(new ApiResponse(200, session, "Cooking step updated"));
});

export const completeSession = asyncHandler(async (req, res) => {
  const { rating } = req.body;
  const session = await cookingService.completeCookingSession(req.user._id, req.params.id, rating);
  return res.status(200).json(new ApiResponse(200, session, "Cooking session completed"));
});
