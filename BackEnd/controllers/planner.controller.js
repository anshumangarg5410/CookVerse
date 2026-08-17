import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as plannerService from "../services/planner.service.js";

export const getPlan = asyncHandler(async (req, res) => {
  const plan = await plannerService.getMealPlan(req.user._id);
  return res.status(200).json(new ApiResponse(200, plan, "Meal plan fetched"));
});

export const updatePlan = asyncHandler(async (req, res) => {
  const plan = await plannerService.updateMealPlan(req.user._id, req.body);
  return res.status(200).json(new ApiResponse(200, plan, "Meal plan updated"));
});

export const generateShoppingList = asyncHandler(async (req, res) => {
  const list = await plannerService.generateShoppingListFromPlan(req.user._id);
  return res.status(201).json(new ApiResponse(201, list, "Shopping list generated from meal plan"));
});
