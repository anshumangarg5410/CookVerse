import { RecipeVault } from "../models/recipeVault.model.js";

export const getUserVault = async (userId, folder) => {
  const query = { userId };
  if (folder && folder !== "all") {
    if (folder === "favorites") query.favorite = true;
    else query.folder = folder;
  }
  return await RecipeVault.find(query).populate("recipeId");
};

export const saveToVault = async (userId, recipeId, folder = "Favorites", notes = "") => {
  return await RecipeVault.create({ userId, recipeId, folder, notes, favorite: true });
};

export const toggleFavorite = async (userId, vaultId) => {
  const item = await RecipeVault.findOne({ _id: vaultId, userId });
  if (!item) throw new Error("Vault item not found");
  item.favorite = !item.favorite;
  await item.save();
  return item;
};

export const removeFromVault = async (userId, vaultId) => {
  return await RecipeVault.findOneAndDelete({ _id: vaultId, userId });
};
