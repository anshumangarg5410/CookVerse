import { Router } from "express";
import { subscribeNewsletter } from "../controllers/newsletter.controller.js";
import { newsletterRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

// POST /api/newsletter/subscribe
router.post("/subscribe", newsletterRateLimiter, subscribeNewsletter);

export default router;
