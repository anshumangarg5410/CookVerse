import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as aiService from "../services/ai.service.js";

export const generateRecipe = asyncHandler(async (req, res) => {
  const { prompt, dietary } = req.body;
  const result = await aiService.generateAIRecipe(req.user._id, prompt, dietary);
  return res.status(201).json(new ApiResponse(201, result, "AI recipe synthesized"));
});

export const chatAssistant = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const result = await aiService.chatWithAIAssistant(req.user._id, message);
  return res.status(200).json(new ApiResponse(200, result, "AI response generated"));
});
