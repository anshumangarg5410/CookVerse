import { FoodScannerHistory } from "../models/foodScannerHistory.model.js";

export const logScanResult = async (userId, scanData) => {
  return await FoodScannerHistory.create({ userId, ...scanData });
};

export const getScanHistory = async (userId) => {
  return await FoodScannerHistory.find({ userId }).sort({ createdAt: -1 });
};
