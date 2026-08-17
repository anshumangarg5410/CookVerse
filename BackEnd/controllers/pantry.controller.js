import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as pantryService from "../services/pantry.service.js";

export const getPantry = asyncHandler(async (req, res) => {
  const items = await pantryService.getPantryItems(req.user._id);
  return res.status(200).json(new ApiResponse(200, items, "Pantry items fetched"));
});

export const addPantryItem = asyncHandler(async (req, res) => {
  const item = await pantryService.addPantryItem(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, item, "Pantry item added"));
});

export const updateStock = asyncHandler(async (req, res) => {
  const item = await pantryService.updatePantryStock(req.user._id, req.params.id, req.body.stockLevel);
  return res.status(200).json(new ApiResponse(200, item, "Pantry stock updated"));
});

export const deletePantryItem = asyncHandler(async (req, res) => {
  await pantryService.deletePantryItem(req.user._id, req.params.id);
  return res.status(200).json(new ApiResponse(200, null, "Pantry item deleted"));
});
