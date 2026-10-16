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
} from "../controllers/product.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Public product barcode lookup (enriched with isSaved if authenticated)
router.get("/barcode/:barcode", optionalAuth, getProductByBarcode);

// Scan history
router.get("/history", optionalAuth, getScanHistory);
router.post("/history", optionalAuth, saveProductToHistory);
router.delete("/history/:barcode", requireAuth, deleteScanHistoryItem);
router.delete("/history", requireAuth, clearScanHistory);

// Product favorites
router.get("/favorites", requireAuth, getSavedProducts);
router.post("/favorites", requireAuth, toggleProductFavorite);

// Ingredient label text / OCR analysis
router.post("/label-analysis", optionalAuth, analyzeIngredientLabel);

export default router;
