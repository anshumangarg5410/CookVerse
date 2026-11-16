import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import foodLogService from "../services/foodLog.service.js";

/**
 * GET /api/food-log?date=YYYY-MM-DD
 * Get the user's food diary and calorie totals for a specific date
 */
export const getDailyLog = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;
  const date = req.query.date || new Date().toISOString().slice(0, 10);

  const data = await foodLogService.getDailyLog(userId, date);
  return res
    .status(200)
    .json(new ApiResponse(200, "Daily food log retrieved successfully", data));
});

/**
 * POST /api/food-log/item
 * Add a food item to the user's diary
 */
export const addFoodLogItem = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;
  const { date, item } = req.body;

  if (!date || !item) {
    throw ApiError.badRequest("Date and item data are required");
  }

  const updatedLog = await foodLogService.addItem(userId, date, item);
  return res
    .status(201)
    .json(new ApiResponse(201, "Food item logged successfully", updatedLog));
});

/**
 * PUT /api/food-log/item/:itemId
 * Update an existing food item in the user's diary
 */
export const updateFoodLogItem = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;
  const { itemId } = req.params;
  const { date, ...updateData } = req.body;

  if (!date || !itemId) {
    throw ApiError.badRequest("Date and Item ID are required");
  }

  const updatedLog = await foodLogService.updateItem(
    userId,
    date,
    itemId,
    updateData
  );
  return res
    .status(200)
    .json(new ApiResponse(200, "Food entry updated successfully", updatedLog));
});

/**
 * DELETE /api/food-log/item/:itemId?date=YYYY-MM-DD
 * Delete a food item from the diary
 */
export const deleteFoodLogItem = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;
  const { itemId } = req.params;
  const { date } = req.query;

  if (!date || !itemId) {
    throw ApiError.badRequest("Date and Item ID are required");
  }

  const updatedLog = await foodLogService.deleteItem(userId, date, itemId);
  return res
    .status(200)
    .json(new ApiResponse(200, "Food entry removed successfully", updatedLog));
});

/**
 * GET /api/food-log/trends?days=7
 * Get weekly trend summary
 */
export const getTrends = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;
  const days = Number(req.query.days) || 7;

  const data = await foodLogService.getWeeklyTrend(userId, days);
  return res
    .status(200)
    .json(new ApiResponse(200, "Weekly nutrition trends retrieved", data));
});
