import { Router } from "express";
import { optionalAuth } from "../middleware/auth.middleware.js";
import {
  discoverRecipes,
  searchRecipes,
  getRecipeById,
  getCategories,
  getCuisines,
  getRandomRecipe,
} from "../controllers/recipe.controller.js";

const router = Router();

// 1. Static and discovery routes
router.get("/categories", getCategories);
router.get("/cuisines", getCuisines);
router.get("/search", optionalAuth, searchRecipes);
router.get("/random", optionalAuth, getRandomRecipe);

// 2. Discover / explore
router.get("/", optionalAuth, discoverRecipes);

// 3. Dynamic lookup by ID
router.get("/:id", optionalAuth, getRecipeById);

export default router;
