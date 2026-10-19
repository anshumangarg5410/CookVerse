import { Router } from "express";
import { getProductByBarcode } from "../controllers/scannerController.js";
import { optionalAuth } from "../middleware/auth.middleware.js";
import { scannerRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

/**
 * GET /api/scanner/barcode/:barcode
 * Public product barcode lookup with rate limiting & optional authentication
 */
router.get("/barcode/:barcode", scannerRateLimiter, optionalAuth, getProductByBarcode);

export default router;
