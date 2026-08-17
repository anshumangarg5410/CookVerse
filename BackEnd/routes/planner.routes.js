import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { getPlan, updatePlan, generateShoppingList } from "../controllers/planner.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getPlan).put(updatePlan);
router.route("/generate-shopping-list").post(generateShoppingList);

export default router;
