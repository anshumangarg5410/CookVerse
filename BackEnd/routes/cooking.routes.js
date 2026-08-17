import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { startSession, updateStep, completeSession } from "../controllers/cooking.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/start").post(startSession);
router.route("/:id/step").patch(updateStep);
router.route("/:id/complete").patch(completeSession);

export default router;
