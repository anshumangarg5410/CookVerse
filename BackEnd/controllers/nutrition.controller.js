import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as nutritionService from "../services/nutrition.service.js";

export const getNutrition = asyncHandler(async (req, res) => {
  const dateStr = req.query.date || new Date().toISOString().split("T")[0];
  const log = await nutritionService.getNutritionForDate(req.user._id, dateStr);
  return res.status(200).json(new ApiResponse(200, log, "Nutrition log fetched"));
});

export const updateNutrition = asyncHandler(async (req, res) => {
  const dateStr = req.body.date || new Date().toISOString().split("T")[0];
  const log = await nutritionService.updateNutritionLog(req.user._id, dateStr, req.body);
  return res.status(200).json(new ApiResponse(200, log, "Nutrition log updated"));
});
