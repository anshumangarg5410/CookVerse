import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.model.js";

/**
 * Controller retrieving all synchronized user data (shopping list, saved recipes, meal plan)
 * GET /api/user/sync
 */
export const getSyncData = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return ApiResponse.success(res, 200, "Sync data retrieved successfully", {
    shoppingList: user.shoppingList || [],
    savedRecipes: user.savedRecipes || [],
    customRecipes: user.customRecipes || [],
    scanHistory: user.scanHistory || [],
    savedProducts: user.savedProducts || [],
    mealPlan: user.mealPlan || {},
  });
});

/**
 * Controller updating full shopping list
 * PUT /api/user/shopping-list
 */
export const updateShoppingList = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) {
    throw ApiError.badRequest("Items must be an array");
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: { shoppingList: items } },
    { new: true, runValidators: true }
  );

  return ApiResponse.success(res, 200, "Shopping list updated successfully", {
    shoppingList: user.shoppingList,
  });
});

/**
 * Controller adding single shopping item
 * POST /api/user/shopping-list
 */
export const addShoppingItem = asyncHandler(async (req, res) => {
  const { name, category } = req.body;
  if (!name || !name.trim()) {
    throw ApiError.badRequest("Item name is required");
  }

  const newItem = {
    id: String(Date.now()),
    name: name.trim(),
    category: category || "Produce",
    checked: false,
  };

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $push: { shoppingList: newItem } },
    { new: true }
  );

  return ApiResponse.success(res, 201, "Item added to shopping list", {
    item: newItem,
    shoppingList: user.shoppingList,
  });
});

/**
 * Controller toggling/updating single shopping item
 * PATCH /api/user/shopping-list/:id
 */
export const updateShoppingItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { checked, name, category } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const itemIndex = user.shoppingList.findIndex((item) => String(item.id) === String(id));
  if (itemIndex === -1) {
    throw ApiError.notFound("Item not found in shopping list");
  }

  if (typeof checked === "boolean") {
    user.shoppingList[itemIndex].checked = checked;
  }
  if (name) {
    user.shoppingList[itemIndex].name = name;
  }
  if (category) {
    user.shoppingList[itemIndex].category = category;
  }

  user.markModified("shoppingList");
  await user.save();

  return ApiResponse.success(res, 200, "Item updated successfully", {
    shoppingList: user.shoppingList,
  });
});

/**
 * Controller deleting single shopping item
 * DELETE /api/user/shopping-list/:id
 */
export const deleteShoppingItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $pull: { shoppingList: { id: String(id) } } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Item deleted successfully", {
    shoppingList: user.shoppingList,
  });
});

/**
 * Controller updating full saved recipes list
 * PUT /api/user/saved-recipes
 */
export const updateSavedRecipes = asyncHandler(async (req, res) => {
  const { recipes } = req.body;
  if (!Array.isArray(recipes)) {
    throw ApiError.badRequest("Recipes must be an array");
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: { savedRecipes: recipes } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Saved recipes updated successfully", {
    savedRecipes: user.savedRecipes,
  });
});

/**
 * Controller toggling saved recipe (add if not present, remove if present)
 * POST /api/user/saved-recipes
 */
export const toggleSavedRecipe = asyncHandler(async (req, res) => {
  const { recipe } = req.body;
  if (!recipe || !recipe.id) {
    throw ApiError.badRequest("Valid recipe object with id is required");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const existingIndex = user.savedRecipes.findIndex(
    (r) => String(r.id) === String(recipe.id)
  );

  let isSaved = false;
  if (existingIndex > -1) {
    user.savedRecipes.splice(existingIndex, 1);
    isSaved = false;
  } else {
    user.savedRecipes.push({
      ...recipe,
      id: String(recipe.id),
      savedAt: new Date(),
    });
    isSaved = true;
  }

  user.markModified("savedRecipes");
  await user.save();

  return ApiResponse.success(
    res,
    200,
    isSaved ? "Recipe saved successfully" : "Recipe removed from saved",
    {
      isSaved,
      savedRecipes: user.savedRecipes,
    }
  );
});

/**
 * Controller removing single saved recipe
 * DELETE /api/user/saved-recipes/:id
 */
export const deleteSavedRecipe = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $pull: { savedRecipes: { id: String(id) } } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Recipe removed from saved", {
    savedRecipes: user.savedRecipes,
  });
});

/**
 * Controller updating meal plan
 * PUT /api/user/meal-plan
 */
export const updateMealPlan = asyncHandler(async (req, res) => {
  const { mealPlan } = req.body;
  if (!mealPlan || typeof mealPlan !== "object") {
    throw ApiError.badRequest("Meal plan object is required");
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: { mealPlan } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Meal plan updated successfully", {
    mealPlan: user.mealPlan,
  });
});

/**
 * Controller retrieving user-created custom recipes
 * GET /api/user/custom-recipes
 */
export const getCustomRecipes = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return ApiResponse.success(res, 200, "Custom recipes retrieved successfully", {
    customRecipes: user.customRecipes || [],
  });
});

/**
 * Controller creating a user-owned custom recipe
 * POST /api/user/custom-recipes
 */
export const createCustomRecipe = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    prepTime,
    cookTime,
    time,
    servings,
    category,
    tags,
    ingredients,
    instructions,
    imageUrl,
  } = req.body;

  if (!title || !title.trim()) {
    throw ApiError.badRequest("Recipe title is required");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const newRecipe = {
    id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title: title.trim(),
    description: description ? description.trim() : "",
    prepTime: prepTime || "15 mins",
    cookTime: cookTime || "20 mins",
    time: time || cookTime || "20 min",
    cookTimeMinutes: parseInt(cookTime) || 20,
    prepTimeMinutes: parseInt(prepTime) || 15,
    servings: Number(servings) || 2,
    category: category || "Vegetarian",
    tags: Array.isArray(tags) && tags.length > 0 ? tags : ["Homemade", category || "Custom"],
    ingredients: Array.isArray(ingredients) ? ingredients : (ingredients ? [ingredients] : []),
    instructions: Array.isArray(instructions) ? instructions : (instructions ? [instructions] : []),
    imageUrl: imageUrl || "",
    isUserCreated: true,
    isSaved: true,
    createdBy: req.user.id,
    createdAt: new Date(),
  };

  if (!user.customRecipes) user.customRecipes = [];
  user.customRecipes.unshift(newRecipe);

  // Automatically save it so it shows up in "Your Saved Recipes" immediately
  if (!user.savedRecipes) user.savedRecipes = [];
  user.savedRecipes.unshift(newRecipe);

  user.markModified("customRecipes");
  user.markModified("savedRecipes");
  await user.save();

  return ApiResponse.success(res, 201, "Recipe created and saved successfully", {
    recipe: newRecipe,
    customRecipes: user.customRecipes,
    savedRecipes: user.savedRecipes,
  });
});

/**
 * Controller updating a user-owned custom recipe
 * PUT /api/user/custom-recipes/:id
 */
export const updateCustomRecipe = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const customIndex = (user.customRecipes || []).findIndex(
    (r) => String(r.id) === String(id)
  );

  if (customIndex === -1) {
    throw ApiError.notFound("Recipe not found or you do not have permission to edit it");
  }

  const updatedRecipe = {
    ...user.customRecipes[customIndex],
    ...updates,
    id: String(id),
    isUserCreated: true,
    updatedAt: new Date(),
  };

  user.customRecipes[customIndex] = updatedRecipe;

  // Also sync in savedRecipes if saved
  const savedIndex = (user.savedRecipes || []).findIndex(
    (r) => String(r.id) === String(id)
  );
  if (savedIndex !== -1) {
    user.savedRecipes[savedIndex] = {
      ...user.savedRecipes[savedIndex],
      ...updatedRecipe,
    };
  }

  user.markModified("customRecipes");
  user.markModified("savedRecipes");
  await user.save();

  return ApiResponse.success(res, 200, "Recipe updated successfully", {
    recipe: updatedRecipe,
    customRecipes: user.customRecipes,
    savedRecipes: user.savedRecipes,
  });
});

/**
 * Controller deleting a user-owned custom recipe
 * DELETE /api/user/custom-recipes/:id
 */
export const deleteCustomRecipe = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  user.customRecipes = (user.customRecipes || []).filter(
    (r) => String(r.id) !== String(id)
  );
  user.savedRecipes = (user.savedRecipes || []).filter(
    (r) => String(r.id) !== String(id)
  );

  user.markModified("customRecipes");
  user.markModified("savedRecipes");
  await user.save();

  return ApiResponse.success(res, 200, "Recipe deleted successfully", {
    customRecipes: user.customRecipes,
    savedRecipes: user.savedRecipes,
  });
});

