import { Router } from "express";
import requireAuth from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { aiRateLimiter } from "../middleware/rateLimit.middleware.js";
import {
  aiGenerateRecipeSchema,
  aiSaveRecipeSchema,
  aiEstimateNutritionSchema,
} from "../validators/ai.validator.js";
import {
  generateRecipe,
  saveRecipe,
  estimateNutrition,
  expandExclusions,
} from "../controllers/ai.controller.js";

const router = Router();

// Protect all AI routes with authentication
router.use(requireAuth);

/**
 * Generate a recipe on demand via Gemini AI (preview only, unpersisted)
 * POST /api/ai/generate-recipe
 */
router.post(
  "/generate-recipe",
  aiRateLimiter,
  validate(aiGenerateRecipeSchema),
  generateRecipe
);

/**
 * Save an AI-generated recipe to user's MongoDB collection
 * POST /api/ai/save-recipe
 */
router.post(
  "/save-recipe",
  validate(aiSaveRecipeSchema),
  saveRecipe
);

/**
 * Estimate nutritional content of a food entry using Gemini AI
 * POST /api/ai/estimate-nutrition
 */
router.post(
  "/estimate-nutrition",
  validate(aiEstimateNutritionSchema),
  estimateNutrition
);

/**
 * Expands an ingredient to all its hidden/chemical packaging aliases using Gemini AI
 * POST /api/ai/expand-exclusions
 */
router.post(
  "/expand-exclusions",
  expandExclusions
);

export default router;
