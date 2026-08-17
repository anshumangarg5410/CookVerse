import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { generateRecipe, chatAssistant } from "../controllers/ai.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/generate-recipe").post(generateRecipe);
router.route("/chat").post(chatAssistant);

export default router;
