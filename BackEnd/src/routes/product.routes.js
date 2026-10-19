import { Router } from "express";
import {
  getProductByBarcode,
  saveProductToHistory,
  getScanHistory,
  deleteScanHistoryItem,
  clearScanHistory,
  toggleProductFavorite,
  getSavedProducts,
  analyzeIngredientLabel,
  assessProduct,
  extractPackagingLabel,
  askProductNutrition,
} from "../controllers/product.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.middleware.js";
import { scannerRateLimiter } from "../middleware/rateLimit.middleware.js";
import { validate, validateParams } from "../middleware/validate.middleware.js";
import {
  barcodeParamSchema,
  productHistorySchema,
  productFavoriteSchema,
  labelAnalysisSchema,
  productAssessmentSchema,
  packagingLabelExtractionSchema,
  nutritionQuestionSchema,
} from "../validators/product.validator.js";

const router = Router();

// Public product barcode lookup (rate limited and parameter validated)
router.get(
  "/barcode/:barcode",
  scannerRateLimiter,
  validateParams(barcodeParamSchema),
  optionalAuth,
  getProductByBarcode
);

// Scan history
router.get("/history", optionalAuth, getScanHistory);
router.post(
  "/history",
  scannerRateLimiter,
  validate(productHistorySchema),
  optionalAuth,
  saveProductToHistory
);
router.delete(
  "/history/:barcode",
  requireAuth,
  validateParams(barcodeParamSchema),
  deleteScanHistoryItem
);
router.delete("/history", requireAuth, clearScanHistory);

// Product favorites
router.get("/favorites", requireAuth, getSavedProducts);
router.post(
  "/favorites",
  requireAuth,
  validate(productFavoriteSchema),
  toggleProductFavorite
);

// Ingredient label text / OCR analysis (rate limited and payload validated)
router.post(
  "/label-analysis",
  scannerRateLimiter,
  validate(labelAnalysisSchema),
  optionalAuth,
  analyzeIngredientLabel
);

// Personalized Product Nutrition Intelligence Assessment
router.post(
  "/assess",
  scannerRateLimiter,
  validate(productAssessmentSchema),
  optionalAuth,
  assessProduct
);

// AI-assisted packaging label OCR & nutrient extraction via Gemini Vision
router.post(
  "/extract-label",
  scannerRateLimiter,
  validate(packagingLabelExtractionSchema),
  optionalAuth,
  extractPackagingLabel
);

// Plain-language AI nutrition explanation & food Q&A via Gemini
router.post(
  "/ask-nutrition",
  scannerRateLimiter,
  validate(nutritionQuestionSchema),
  optionalAuth,
  askProductNutrition
);

export default router;

