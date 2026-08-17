import { Pantry } from "../models/pantry.model.js";

export const getPantryItems = async (userId) => {
  return await Pantry.find({ userId }).sort({ expiryDate: 1 });
};

export const addPantryItem = async (userId, itemData) => {
  return await Pantry.create({ userId, ...itemData });
};

export const updatePantryStock = async (userId, itemId, stockLevel) => {
  const item = await Pantry.findOne({ _id: itemId, userId });
  if (!item) throw new Error("Item not found");
  item.stockLevel = stockLevel;
  item.lowStockAlert = stockLevel <= 20;
  await item.save();
  return item;
};

export const deletePantryItem = async (userId, itemId) => {
  return await Pantry.findOneAndDelete({ _id: itemId, userId });
};
