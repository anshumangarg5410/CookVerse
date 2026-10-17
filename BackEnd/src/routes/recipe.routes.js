import { Router } from "express";
import requireAuth, { optionalAuth } from "../middleware/auth.middleware.js";
import {
  discoverRecipes,
  searchRecipes,
  getRecipeById,
  getCategories,
  getCuisines,
  getRandomRecipe,
  getGeneratedRecipes,
  generateRecipes,
  deleteGeneratedRecipe,
} from "../controllers/recipe.controller.js";

const router = Router();

// 1. AI Generated recipes (Authenticated)
router.get("/generated", requireAuth, getGeneratedRecipes);
router.post("/generate", requireAuth, generateRecipes);
router.delete("/generated/:id", requireAuth, deleteGeneratedRecipe);

// 2. Static and discovery routes
router.get("/categories", getCategories);
router.get("/cuisines", getCuisines);
router.get("/search", optionalAuth, searchRecipes);
router.get("/random", optionalAuth, getRandomRecipe);

// 3. Discover / explore
router.get("/discover", optionalAuth, discoverRecipes);
router.get("/", optionalAuth, discoverRecipes);

// 4. Dynamic lookup by ID
router.get("/:id", optionalAuth, getRecipeById);

export default router;
