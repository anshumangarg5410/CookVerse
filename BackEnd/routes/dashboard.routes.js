import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { getOverview } from "../controllers/dashboard.controller.js";

const router = Router();

// Single aggregated overview endpoint
router.route("/overview").get(verifyJWT, getOverview);

export default router;
