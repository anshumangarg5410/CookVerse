import { Router } from "express";
import { submitContactSupport } from "../controllers/support.controller.js";
import { optionalAuth } from "../middleware/auth.middleware.js";
import { supportRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

// POST /api/support/contact
router.post("/contact", supportRateLimiter, optionalAuth, submitContactSupport);

export default router;
