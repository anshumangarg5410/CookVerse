import { Router } from "express";
import {
  getProductByBarcode,
  saveProductToHistory,
  toggleProductFavorite,
} from "../controllers/product.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Public product barcode lookup (enriched with isSaved if authenticated)
router.get("/barcode/:barcode", optionalAuth, getProductByBarcode);

// Scan history
router.post("/history", optionalAuth, saveProductToHistory);

// Product favorites
router.post("/favorites", requireAuth, toggleProductFavorite);

export default router;
