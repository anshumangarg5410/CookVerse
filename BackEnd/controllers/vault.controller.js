import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as vaultService from "../services/vault.service.js";

export const getVault = asyncHandler(async (req, res) => {
  const items = await vaultService.getUserVault(req.user._id, req.query.folder);
  return res.status(200).json(new ApiResponse(200, items, "Vault items fetched"));
});

export const saveRecipeToVault = asyncHandler(async (req, res) => {
  const { recipeId, folder, notes } = req.body;
  const item = await vaultService.saveToVault(req.user._id, recipeId, folder, notes);
  return res.status(201).json(new ApiResponse(201, item, "Saved to vault successfully"));
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const item = await vaultService.toggleFavorite(req.user._id, req.params.id);
  return res.status(200).json(new ApiResponse(200, item, "Favorite status updated"));
});

export const removeFromVault = asyncHandler(async (req, res) => {
  await vaultService.removeFromVault(req.user._id, req.params.id);
  return res.status(200).json(new ApiResponse(200, null, "Removed from vault"));
});
