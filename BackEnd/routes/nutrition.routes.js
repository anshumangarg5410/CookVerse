import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { getNutrition, updateNutrition } from "../controllers/nutrition.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getNutrition).post(updateNutrition);

export default router;
