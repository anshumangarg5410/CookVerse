import { Router } from "express";
import requireAuth from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  updateShoppingListSchema,
  addShoppingItemSchema,
  updateShoppingItemSchema,
  updateSavedRecipesSchema,
  toggleSavedRecipeSchema,
  createCustomRecipeSchema,
  updateCustomRecipeSchema,
  createCollectionSchema,
  importRecipeSchema,
  updateMealPlanSchema,
} from "../validators/sync.validator.js";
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
  getCollections,
  createCollection,
  deleteCollection,
  importRecipeFromUrl,
} from "../controllers/sync.controller.js";
import {
  getNutritionProfile,
  updateNutritionProfile,
  resetThresholdDefaults,
  addExcludedIngredient,
  removeExcludedIngredient,
} from "../controllers/nutritionProfile.controller.js";
import {
  updateNutritionProfileSchema,
  addExclusionSchema,
} from "../validators/nutritionProfile.validator.js";
import { avatarUploadMiddleware } from "../middleware/upload.middleware.js";
import {
  uploadAvatar,
  deleteAvatar,
  getUserProfile,
} from "../controllers/auth.controller.js";

const router = Router();

// Protect all sync routes with requireAuth
router.use(requireAuth);

// Profile and Avatar endpoints (/api/user/profile, /api/user/avatar)
router.get("/profile", getUserProfile);
router.post("/avatar", avatarUploadMiddleware, uploadAvatar);
router.delete("/avatar", deleteAvatar);

// Data sync bundle
router.get("/sync", getSyncData);

// Shopping list operations
router.route("/shopping-list")
  .put(validate(updateShoppingListSchema), updateShoppingList)
  .post(validate(addShoppingItemSchema), addShoppingItem);

router.route("/shopping-list/:id")
  .patch(validate(updateShoppingItemSchema), updateShoppingItem)
  .delete(deleteShoppingItem);

// Saved recipes operations
router.route("/saved-recipes")
  .put(validate(updateSavedRecipesSchema), updateSavedRecipes)
  .post(validate(toggleSavedRecipeSchema), toggleSavedRecipe);

router.delete("/saved-recipes/:id", deleteSavedRecipe);

// Custom user-created recipes operations
router.route("/custom-recipes")
  .get(getCustomRecipes)
  .post(validate(createCustomRecipeSchema), createCustomRecipe);

router.route("/custom-recipes/:id")
  .put(validate(updateCustomRecipeSchema), updateCustomRecipe)
  .delete(deleteCustomRecipe);

// Recipe collections operations
router.route("/collections")
  .get(getCollections)
  .post(validate(createCollectionSchema), createCollection);

router.delete("/collections/:name", deleteCollection);

// Recipe URL importer
router.post("/recipes/import", validate(importRecipeSchema), importRecipeFromUrl);

// Meal planner operations
router.put("/meal-plan", validate(updateMealPlanSchema), updateMealPlan);

// Personalized Nutrition Profile & Thresholds operations
router.route("/nutrition-profile")
  .get(getNutritionProfile)
  .put(validate(updateNutritionProfileSchema), updateNutritionProfile);

router.post("/nutrition-profile/reset-defaults", resetThresholdDefaults);

// AI-powered ingredient exclusions management
router.post(
  "/nutrition-profile/exclusions",
  validate(addExclusionSchema),
  addExcludedIngredient
);
router.delete("/nutrition-profile/exclusions/:name", removeExcludedIngredient);

export default router;

