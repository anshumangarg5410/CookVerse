import { Router } from "express";
import requireAuth from "../middleware/auth.middleware.js";
import {
  getSyncData,
  updateShoppingList,
  addShoppingItem,
  updateShoppingItem,
  deleteShoppingItem,
  updateSavedRecipes,
  toggleSavedRecipe,
  deleteSavedRecipe,
  getCustomRecipes,
  createCustomRecipe,
  updateCustomRecipe,
  deleteCustomRecipe,
  updateMealPlan,
} from "../controllers/sync.controller.js";

const router = Router();

// Protect all sync routes with requireAuth
router.use(requireAuth);

// Data sync bundle
router.get("/sync", getSyncData);

// Shopping list operations
router.route("/shopping-list")
  .put(updateShoppingList)
  .post(addShoppingItem);

router.route("/shopping-list/:id")
  .patch(updateShoppingItem)
  .delete(deleteShoppingItem);

// Saved recipes operations
router.route("/saved-recipes")
  .put(updateSavedRecipes)
  .post(toggleSavedRecipe);

router.delete("/saved-recipes/:id", deleteSavedRecipe);

// Custom user-created recipes operations
router.route("/custom-recipes")
  .get(getCustomRecipes)
  .post(createCustomRecipe);

router.route("/custom-recipes/:id")
  .put(updateCustomRecipe)
  .delete(deleteCustomRecipe);

// Meal planner operations
router.put("/meal-plan", updateMealPlan);

export default router;

