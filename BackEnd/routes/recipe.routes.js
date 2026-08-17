import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  getRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from "../controllers/recipe.controller.js";

const router = Router();

router.route("/").get(getRecipes).post(verifyJWT, createRecipe);
router
  .route("/:id")
  .get(getRecipe)
  .put(verifyJWT, updateRecipe)
  .delete(verifyJWT, deleteRecipe);

export default router;
