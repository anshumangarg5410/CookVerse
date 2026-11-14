import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import {
  User,
  SavedRecipe,
  CustomRecipe,
  ShoppingList,
  MealPlan,
  ScanHistory,
  SavedProduct,
} from "../models/index.js";

const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * Controller retrieving all synchronized user data (shopping list, saved recipes, meal plan, custom recipes)
 * GET /api/user/sync
 */
export const getSyncData = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const connected = isDbConnected();

  let savedRecipes = [];
  let customRecipes = [];
  let shoppingListDoc = null;
  let scanHistory = [];
  let savedProducts = [];
  let mealPlanDoc = null;

  if (connected) {
    const results = await Promise.all([
      SavedRecipe.find({ userId }).sort({ savedAt: -1 }).lean(),
      CustomRecipe.find({ userId }).sort({ createdAt: -1 }).lean(),
      ShoppingList.findOne({ userId }).lean(),
      ScanHistory.find({ userId }).sort({ scannedAt: -1 }).limit(50).lean(),
      SavedProduct.find({ userId }).sort({ savedAt: -1 }).lean(),
      MealPlan.findOne({ userId }).sort({ updatedAt: -1 }).lean(),
    ]);
    savedRecipes = results[0] || [];
    customRecipes = results[1] || [];
    shoppingListDoc = results[2];
    scanHistory = results[3] || [];
    savedProducts = results[4] || [];
    mealPlanDoc = results[5];
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  // Format shopping list
  const shoppingListItems = (shoppingListDoc?.items && shoppingListDoc.items.length > 0)
    ? shoppingListDoc.items
    : (user.shoppingList || []);

  // Format saved recipes
  const formattedSavedRecipes = (savedRecipes && savedRecipes.length > 0)
    ? savedRecipes.map((r) => ({
        ...r,
        id: r.recipeId || r.id || String(r._id),
        isSaved: true,
      }))
    : (user.savedRecipes || []);

  // Format custom recipes
  const formattedCustomRecipes = (customRecipes && customRecipes.length > 0)
    ? customRecipes.map((r) => ({
        ...r,
        id: r.recipeId || r.id || String(r._id),
      }))
    : (user.customRecipes || []);

  // Format scan history
  const formattedScanHistory = (scanHistory && scanHistory.length > 0)
    ? scanHistory.map((s) => ({
        ...s,
        id: s._id ? String(s._id) : s.barcode,
      }))
    : (user.scanHistory || []);

  // Format saved products
  const formattedSavedProducts = (savedProducts && savedProducts.length > 0)
    ? savedProducts.map((p) => ({
        ...p,
        id: p.barcode || (p._id ? String(p._id) : undefined),
        isSaved: true,
      }))
    : (user.savedProducts || []);

  // Format meal plan
  const mealPlanData = mealPlanDoc?.planData || user.mealPlan || {};

  return ApiResponse.success(res, 200, "Sync data retrieved successfully", {
    shoppingList: shoppingListItems,
    savedRecipes: formattedSavedRecipes,
    customRecipes: formattedCustomRecipes,
    recipeCollections: user.recipeCollections || [
      "Breakfast",
      "Lunch",
      "Dinner",
      "Snacks",
      "High Protein",
      "Family Favorites",
    ],
    scanHistory: formattedScanHistory,
    savedProducts: formattedSavedProducts,
    mealPlan: mealPlanData,
    nutritionProfile:
      typeof user.toSafeObject === "function"
        ? user.toSafeObject().nutritionProfile
        : user.nutritionProfile || null,
  });
});

/**
 * Controller updating full shopping list
 * PUT /api/user/shopping-list
 */
export const updateShoppingList = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { items } = req.body;
  if (!Array.isArray(items)) {
    throw ApiError.badRequest("Items must be an array");
  }

  const normalizedItems = items.map((it, idx) => ({
    id: String(it.id || `item_${Date.now()}_${idx}`),
    ingredientName: it.ingredientName || it.name || "Item",
    name: it.name || it.ingredientName || "Item",
    quantity: it.quantity ?? 1,
    unit: it.unit || "",
    category: it.category || "Produce",
    isPurchased: Boolean(it.isPurchased || it.checked),
    checked: Boolean(it.checked || it.isPurchased),
    addedAt: it.addedAt ? new Date(it.addedAt) : new Date(),
  }));

  if (isDbConnected()) {
    await ShoppingList.findOneAndUpdate(
      { userId },
      { $set: { items: normalizedItems, name: "My Shopping List" } },
      { upsert: true, new: true, runValidators: true }
    );
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { shoppingList: normalizedItems } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Shopping list updated successfully", {
    shoppingList: user?.shoppingList || normalizedItems,
  });
});

/**
 * Controller adding single shopping item
 * POST /api/user/shopping-list
 */
export const addShoppingItem = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { name, category, quantity, unit, ingredientName } = req.body;
  const itemName = (name || ingredientName || "").trim();

  if (!itemName) {
    throw ApiError.badRequest("Item name is required");
  }

  const newItem = {
    id: String(Date.now()),
    ingredientName: itemName,
    name: itemName,
    category: category || "Produce",
    quantity: quantity ?? 1,
    unit: unit || "",
    checked: false,
    isPurchased: false,
    addedAt: new Date(),
  };

  if (isDbConnected()) {
    await ShoppingList.findOneAndUpdate(
      { userId },
      { $push: { items: newItem } },
      { upsert: true, new: true }
    );
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $push: { shoppingList: newItem } },
    { new: true }
  );

  return ApiResponse.success(res, 201, "Item added to shopping list", {
    item: newItem,
    shoppingList: user?.shoppingList || [newItem],
  });
});

/**
 * Controller toggling/updating single shopping item
 * PATCH /api/user/shopping-list/:id
 */
export const updateShoppingItem = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { checked, isPurchased, name, ingredientName, category, quantity, unit } = req.body;

  if (isDbConnected()) {
    let list = await ShoppingList.findOne({ userId });
    if (!list) {
      list = await ShoppingList.create({ userId, items: [] });
    }
    const itemIndex = list.items.findIndex((item) => String(item.id) === String(id));
    if (itemIndex > -1) {
      const resolvedChecked = typeof checked === "boolean" ? checked : (typeof isPurchased === "boolean" ? isPurchased : undefined);
      if (typeof resolvedChecked === "boolean") {
        list.items[itemIndex].checked = resolvedChecked;
        list.items[itemIndex].isPurchased = resolvedChecked;
      }
      if (name || ingredientName) {
        const finalName = (name || ingredientName).trim();
        list.items[itemIndex].name = finalName;
        list.items[itemIndex].ingredientName = finalName;
      }
      if (category) list.items[itemIndex].category = category;
      if (quantity !== undefined) list.items[itemIndex].quantity = quantity;
      if (unit !== undefined) list.items[itemIndex].unit = unit;
      await list.save();
    }
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  if (Array.isArray(user.shoppingList)) {
    const itemIndex = user.shoppingList.findIndex((item) => String(item.id) === String(id));
    if (itemIndex > -1) {
      const resolvedChecked = typeof checked === "boolean" ? checked : (typeof isPurchased === "boolean" ? isPurchased : undefined);
      if (typeof resolvedChecked === "boolean") {
        user.shoppingList[itemIndex].checked = resolvedChecked;
        user.shoppingList[itemIndex].isPurchased = resolvedChecked;
      }
      if (name || ingredientName) {
        const finalName = (name || ingredientName).trim();
        user.shoppingList[itemIndex].name = finalName;
        user.shoppingList[itemIndex].ingredientName = finalName;
      }
      if (category) user.shoppingList[itemIndex].category = category;
      if (quantity !== undefined) user.shoppingList[itemIndex].quantity = quantity;
      if (unit !== undefined) user.shoppingList[itemIndex].unit = unit;
      if (typeof user.markModified === "function") user.markModified("shoppingList");
      if (typeof user.save === "function") await user.save();
    }
  }

  return ApiResponse.success(res, 200, "Item updated successfully", {
    shoppingList: user.shoppingList,
  });
});

/**
 * Controller deleting single shopping item
 * DELETE /api/user/shopping-list/:id
 */
export const deleteShoppingItem = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  if (isDbConnected()) {
    await ShoppingList.findOneAndUpdate(
      { userId },
      { $pull: { items: { id: String(id) } } },
      { new: true }
    );
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $pull: { shoppingList: { id: String(id) } } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Item deleted successfully", {
    shoppingList: user?.shoppingList || [],
  });
});

/**
 * Controller updating full saved recipes list
 * PUT /api/user/saved-recipes
 */
export const updateSavedRecipes = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { recipes } = req.body;
  if (!Array.isArray(recipes)) {
    throw ApiError.badRequest("Recipes must be an array");
  }

  if (isDbConnected()) {
    await SavedRecipe.deleteMany({ userId });
    const docs = recipes.map((r) => {
      const recipeId = String(r.recipeId || r.id || r.mealId || "").trim();
      const title = (r.title || r.name || "Recipe").trim();
      return {
        userId,
        recipeId,
        title,
        name: title,
        description: r.description || "",
        imageUrl: r.imageUrl || r.image || r.thumbnail || "",
        image: r.image || r.imageUrl || r.thumbnail || "",
        thumbnail: r.thumbnail || r.imageUrl || r.image || "",
        category: r.category || "General",
        cuisine: r.cuisine || "Global",
        cookingTime: r.cookingTime || r.time || (r.cookTimeMinutes ? `${r.cookTimeMinutes} mins` : "20 mins"),
        cookTimeMinutes: Number(r.cookTimeMinutes) || 20,
        preparationTime: r.preparationTime || (r.prepTimeMinutes ? `${r.prepTimeMinutes} mins` : "15 mins"),
        prepTimeMinutes: Number(r.prepTimeMinutes) || 15,
        servings: Number(r.servings) || 2,
        calories: Number(r.calories) || null,
        protein: Number(r.protein) || null,
        carbohydrates: Number(r.carbohydrates || r.carbs) || null,
        fat: Number(r.fat) || null,
        dietaryTags: Array.isArray(r.dietaryTags) ? r.dietaryTags : [],
        tags: Array.isArray(r.tags) ? r.tags : [],
        ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
        instructions: Array.isArray(r.instructions) ? r.instructions : [],
        collectionName: r.collection || r.collectionName || "Uncategorized",
        collection: r.collection || r.collectionName || "Uncategorized",
        isFavorite: true,
        isSaved: true,
        isCustom: Boolean(r.isCustom || r.isUserCreated),
        isAiGenerated: Boolean(r.isAiGenerated),
        rawRecipe: r,
        savedAt: r.savedAt ? new Date(r.savedAt) : new Date(),
      };
    }).filter((d) => d.recipeId);

    if (docs.length > 0) {
      await SavedRecipe.insertMany(docs, { ordered: false }).catch(() => {});
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { savedRecipes: recipes } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Saved recipes updated successfully", {
    savedRecipes: user?.savedRecipes || recipes,
  });
});

/**
 * Controller toggling saved recipe (add if not present, remove if present)
 * POST /api/user/saved-recipes
 */
export const toggleSavedRecipe = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { recipe } = req.body;
  if (!recipe || (!recipe.id && !recipe.recipeId && !recipe.mealId)) {
    throw ApiError.badRequest("Valid recipe object with id is required");
  }

  const recipeId = String(recipe.recipeId || recipe.id || recipe.mealId).trim();
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  if (!Array.isArray(user.savedRecipes)) {
    user.savedRecipes = [];
  }

  const existingIndex = user.savedRecipes.findIndex(
    (r) => String(r.id || r.recipeId) === recipeId
  );

  let isSaved = false;
  if (existingIndex > -1) {
    user.savedRecipes.splice(existingIndex, 1);
    isSaved = false;
  } else {
    user.savedRecipes.push({
      ...recipe,
      id: recipeId,
      recipeId,
      savedAt: new Date(),
      isSaved: true,
    });
    isSaved = true;
  }

  if (typeof user.markModified === "function") user.markModified("savedRecipes");
  if (typeof user.save === "function") await user.save();

  if (isDbConnected()) {
    if (isSaved) {
      const title = (recipe.title || recipe.name || "Recipe").trim();
      await SavedRecipe.updateOne(
        { userId, recipeId },
        {
          $setOnInsert: {
            userId,
            recipeId,
            title,
            name: title,
            description: recipe.description || "",
            imageUrl: recipe.imageUrl || recipe.image || recipe.thumbnail || "",
            image: recipe.image || recipe.imageUrl || recipe.thumbnail || "",
            thumbnail: recipe.thumbnail || recipe.imageUrl || recipe.image || "",
            category: recipe.category || "General",
            cuisine: recipe.cuisine || "Global",
            cookingTime: recipe.cookingTime || recipe.time || "20 mins",
            cookTimeMinutes: Number(recipe.cookTimeMinutes) || 20,
            preparationTime: recipe.preparationTime || "15 mins",
            prepTimeMinutes: Number(recipe.prepTimeMinutes) || 15,
            servings: Number(recipe.servings) || 2,
            calories: Number(recipe.calories) || null,
            protein: Number(recipe.protein) || null,
            carbohydrates: Number(recipe.carbohydrates || recipe.carbs) || null,
            fat: Number(recipe.fat) || null,
            dietaryTags: Array.isArray(recipe.dietaryTags) ? recipe.dietaryTags : [],
            tags: Array.isArray(recipe.tags) ? recipe.tags : [],
            ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
            instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
            collectionName: recipe.collection || recipe.collectionName || "Uncategorized",
            collection: recipe.collection || recipe.collectionName || "Uncategorized",
            isFavorite: true,
            isSaved: true,
            isCustom: Boolean(recipe.isCustom || recipe.isUserCreated),
            isAiGenerated: Boolean(recipe.isAiGenerated),
            rawRecipe: recipe,
            savedAt: new Date(),
          },
        },
        { upsert: true }
      );
    } else {
      await SavedRecipe.deleteOne({ userId, recipeId });
    }
  }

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
  const userId = req.user.id;
  const { id } = req.params;

  if (isDbConnected()) {
    await SavedRecipe.deleteMany({
      userId,
      $or: [{ recipeId: String(id) }, { _id: mongoose.isValidObjectId(id) ? id : null }],
    });
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $pull: { savedRecipes: { $or: [{ id: String(id) }, { recipeId: String(id) }] } } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Recipe removed from saved", {
    savedRecipes: user?.savedRecipes || [],
  });
});

/**
 * Controller updating meal plan
 * PUT /api/user/meal-plan
 */
export const updateMealPlan = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { mealPlan, weekStarting } = req.body;
  if (!mealPlan || typeof mealPlan !== "object") {
    throw ApiError.badRequest("Meal plan object is required");
  }

  const currentWeek = weekStarting || new Date().toISOString().split("T")[0];

  if (isDbConnected()) {
    const mealsArray = Object.entries(mealPlan).map(([day, slots]) => ({
      day,
      breakfast: typeof slots === "object" ? slots.breakfast || null : null,
      lunch: typeof slots === "object" ? slots.lunch || null : null,
      dinner: typeof slots === "object" ? slots.dinner || null : null,
      snacks: typeof slots === "object" ? slots.snacks || null : null,
    }));

    await MealPlan.findOneAndUpdate(
      { userId },
      {
        $set: {
          weekStarting: currentWeek,
          meals: mealsArray,
          planData: mealPlan,
        },
      },
      { upsert: true, new: true }
    );
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { mealPlan } },
    { new: true }
  );

  return ApiResponse.success(res, 200, "Meal plan updated successfully", {
    mealPlan: user?.mealPlan || mealPlan,
  });
});

/**
 * Controller retrieving user-created custom recipes with pagination support
 * GET /api/user/custom-recipes
 */
export const getCustomRecipes = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 50);
  const skip = (page - 1) * limit;

  if (isDbConnected()) {
    const [recipes, total] = await Promise.all([
      CustomRecipe.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CustomRecipe.countDocuments({ userId }),
    ]);

    const formatted = recipes.map((r) => ({
      ...r,
      id: r.recipeId || r.id || String(r._id),
    }));

    return ApiResponse.success(res, 200, "Custom recipes retrieved successfully", {
      customRecipes: formatted,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  }

  const user = await User.findById(userId);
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
  const userId = req.user.id;
  const {
    title,
    name,
    description,
    prepTime,
    cookTime,
    time,
    servings,
    category,
    cuisine,
    tags,
    dietaryTags,
    ingredients,
    instructions,
    imageUrl,
    image,
    calories,
    protein,
    collection,
    isFavorite,
    isImported,
    sourceUrl,
  } = req.body;

  const recipeTitle = (title || name || "").trim();
  if (!recipeTitle) {
    throw ApiError.badRequest("Recipe title is required");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const recipeId = `custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const resolvedImage = imageUrl || image || "/assets/my-recipes/dish_creamy_pasta.png";

  const newRecipe = {
    id: recipeId,
    recipeId,
    title: recipeTitle,
    name: recipeTitle,
    description: description ? description.trim() : "",
    prepTime: prepTime || "15 mins",
    cookTime: cookTime || "20 mins",
    time: time || cookTime || "20 mins",
    cookTimeMinutes: parseInt(cookTime) || 20,
    prepTimeMinutes: parseInt(prepTime) || 15,
    servings: Number(servings) || 2,
    category: category || "Vegetarian",
    cuisine: cuisine || "Global",
    calories: Number(calories) || 320,
    protein: Number(protein) || 14,
    collection: collection || "Uncategorized",
    isFavorite: Boolean(isFavorite),
    isSaved: Boolean(isFavorite),
    isImported: Boolean(isImported),
    sourceUrl: sourceUrl || "",
    dietaryTags: Array.isArray(dietaryTags) && dietaryTags.length > 0 ? dietaryTags : [category || "Vegetarian"],
    tags: Array.isArray(tags) && tags.length > 0 ? tags : ["Homemade", category || "Custom"],
    ingredients: Array.isArray(ingredients) ? ingredients : (ingredients ? [ingredients] : []),
    instructions: Array.isArray(instructions) ? instructions : (instructions ? [instructions] : []),
    imageUrl: resolvedImage,
    image: resolvedImage,
    thumbnail: resolvedImage,
    isUserCreated: true,
    createdBy: userId,
    createdAt: new Date(),
  };

  if (!Array.isArray(user.customRecipes)) user.customRecipes = [];
  user.customRecipes.unshift(newRecipe);

  if (newRecipe.isFavorite) {
    if (!Array.isArray(user.savedRecipes)) user.savedRecipes = [];
    user.savedRecipes.unshift(newRecipe);
    if (typeof user.markModified === "function") user.markModified("savedRecipes");
  }

  if (typeof user.markModified === "function") user.markModified("customRecipes");
  if (typeof user.save === "function") await user.save();

  if (isDbConnected()) {
    await CustomRecipe.create({
      userId,
      ...newRecipe,
    }).catch(() => {});

    if (newRecipe.isFavorite) {
      await SavedRecipe.updateOne(
        { userId, recipeId },
        { $setOnInsert: { userId, ...newRecipe, savedAt: new Date() } },
        { upsert: true }
      ).catch(() => {});
    }
  }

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
  const userId = req.user.id;
  const { id } = req.params;
  const updates = req.body;

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const customIndex = (user.customRecipes || []).findIndex(
    (r) => String(r.id || r.recipeId) === String(id)
  );

  if (customIndex === -1) {
    throw ApiError.notFound("Recipe not found or you do not have permission to edit it");
  }

  const resolvedImage = updates.imageUrl || updates.image || user.customRecipes[customIndex].imageUrl;

  const updatedRecipe = {
    ...user.customRecipes[customIndex],
    ...updates,
    id: String(id),
    recipeId: String(id),
    title: (updates.title || updates.name || user.customRecipes[customIndex].title).trim(),
    name: (updates.name || updates.title || user.customRecipes[customIndex].name).trim(),
    imageUrl: resolvedImage,
    image: resolvedImage,
    thumbnail: resolvedImage,
    isUserCreated: true,
    updatedAt: new Date(),
  };

  user.customRecipes[customIndex] = updatedRecipe;

  // Sync in savedRecipes if saved
  const savedIndex = (user.savedRecipes || []).findIndex(
    (r) => String(r.id || r.recipeId) === String(id)
  );
  if (savedIndex !== -1) {
    user.savedRecipes[savedIndex] = {
      ...user.savedRecipes[savedIndex],
      ...updatedRecipe,
    };
    if (typeof user.markModified === "function") user.markModified("savedRecipes");
  }

  if (typeof user.markModified === "function") user.markModified("customRecipes");
  if (typeof user.save === "function") await user.save();

  if (isDbConnected()) {
    await CustomRecipe.updateOne(
      { userId, $or: [{ recipeId: String(id) }, { _id: mongoose.isValidObjectId(id) ? id : null }] },
      { $set: updatedRecipe }
    ).catch(() => {});

    await SavedRecipe.updateMany(
      { userId, recipeId: String(id) },
      { $set: updatedRecipe }
    ).catch(() => {});
  }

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
  const userId = req.user.id;
  const { id } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const recipeIndex = (user.customRecipes || []).findIndex(
    (r) => String(r.id || r.recipeId) === String(id)
  );

  if (recipeIndex === -1) {
    throw ApiError.notFound("Recipe not found or you do not have permission to delete it");
  }

  user.customRecipes.splice(recipeIndex, 1);
  user.savedRecipes = (user.savedRecipes || []).filter(
    (r) => String(r.id || r.recipeId) !== String(id)
  );

  if (typeof user.markModified === "function") user.markModified("customRecipes");
  if (typeof user.markModified === "function") user.markModified("savedRecipes");
  if (typeof user.save === "function") await user.save();

  if (isDbConnected()) {
    await Promise.all([
      CustomRecipe.deleteMany({
        userId,
        $or: [{ recipeId: String(id) }, { _id: mongoose.isValidObjectId(id) ? id : null }],
      }),
      SavedRecipe.deleteMany({ userId, recipeId: String(id) }),
    ]).catch(() => {});
  }

  return ApiResponse.success(res, 200, "Recipe deleted successfully", {
    customRecipes: user.customRecipes,
    savedRecipes: user.savedRecipes,
  });
});

/**
 * Controller retrieving recipe collections
 * GET /api/user/collections
 */
export const getCollections = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("recipeCollections");
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return ApiResponse.success(res, 200, "Collections retrieved successfully", {
    collections: user.recipeCollections || [
      "Breakfast",
      "Lunch",
      "Dinner",
      "Snacks",
      "High Protein",
      "Family Favorites",
    ],
  });
});

/**
 * Controller creating a recipe collection
 * POST /api/user/collections
 */
export const createCollection = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const cleanName = (name || "").trim();

  if (!cleanName) {
    throw ApiError.badRequest("Collection name is required");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const existing = user.recipeCollections || [];
  if (existing.some((c) => c.toLowerCase() === cleanName.toLowerCase())) {
    return ApiResponse.success(res, 200, "Collection already exists", {
      collections: existing,
    });
  }

  user.recipeCollections = [...existing, cleanName];
  if (typeof user.markModified === "function") user.markModified("recipeCollections");
  if (typeof user.save === "function") await user.save();

  return ApiResponse.success(res, 201, "Collection created successfully", {
    collections: user.recipeCollections,
  });
});

/**
 * Controller deleting a recipe collection
 * DELETE /api/user/collections/:name
 */
export const deleteCollection = asyncHandler(async (req, res) => {
  const { name } = req.params;
  const decoded = decodeURIComponent(name).trim();

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  user.recipeCollections = (user.recipeCollections || []).filter(
    (c) => c.toLowerCase() !== decoded.toLowerCase()
  );
  if (typeof user.markModified === "function") user.markModified("recipeCollections");
  if (typeof user.save === "function") await user.save();

  return ApiResponse.success(res, 200, "Collection deleted successfully", {
    collections: user.recipeCollections,
  });
});

/**
 * Secure SSRF-safe URL recipe importer
 * POST /api/user/recipes/import
 */
export const importRecipeFromUrl = asyncHandler(async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== "string") {
    throw ApiError.badRequest("Valid URL is required");
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url.trim());
  } catch {
    throw ApiError.badRequest("Invalid URL format");
  }

  // SSRF Protection: Only allow standard http and https
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw ApiError.badRequest("Unsupported protocol. Only HTTP and HTTPS are permitted.");
  }

  // Check for private / localhost hostnames
  const host = parsedUrl.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(host)
  ) {
    throw ApiError.badRequest("Access to internal host addresses is restricted.");
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (CookVerse Culinary Importer 1.0; +https://cookverse.app)",
        Accept: "text/html,application/xhtml+xml,application/json",
      },
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw ApiError.badRequest(`Remote site returned HTTP status ${response.status}`);
    }

    const html = await response.text();

    // 1. Try to find JSON-LD Recipe structured data
    let recipeData = null;
    const jsonLdMatches = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
    if (jsonLdMatches) {
      for (const tag of jsonLdMatches) {
        try {
          const content = tag.replace(/<\/?script[^>]*>/gi, "");
          const parsed = JSON.parse(content);
          const item = Array.isArray(parsed)
            ? parsed.find((p) => p["@type"] === "Recipe" || (Array.isArray(p["@type"]) && p["@type"].includes("Recipe")))
            : parsed["@graph"]
            ? parsed["@graph"].find((p) => p["@type"] === "Recipe")
            : parsed["@type"] === "Recipe"
            ? parsed
            : null;

          if (item) {
            recipeData = item;
            break;
          }
        } catch {}
      }
    }

    if (recipeData) {
      const title = recipeData.name || recipeData.headline || "Imported Recipe";
      const description = recipeData.description || "";
      const rawImage = recipeData.image;
      const imageUrl = Array.isArray(rawImage)
        ? rawImage[0]?.url || rawImage[0]
        : typeof rawImage === "object"
        ? rawImage?.url
        : rawImage || "/assets/my-recipes/dish_creamy_pasta.png";

      const rawIngredients = recipeData.recipeIngredient || [];
      const ingredients = rawIngredients.map((ing) => {
        if (typeof ing === "string") {
          return { name: ing, measure: "" };
        }
        return { name: ing.name || String(ing), measure: ing.amount || "" };
      });

      const rawInstructions = recipeData.recipeInstructions || [];
      let instructions = [];
      if (Array.isArray(rawInstructions)) {
        instructions = rawInstructions
          .map((step, idx) => {
            if (typeof step === "string") return { stepNumber: idx + 1, instruction: step };
            return { stepNumber: idx + 1, instruction: step.text || step.name || "" };
          })
          .filter((s) => s.instruction);
      } else if (typeof rawInstructions === "string") {
        instructions = rawInstructions
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((step, idx) => ({ stepNumber: idx + 1, instruction: step }));
      }

      return ApiResponse.success(res, 200, "Recipe extracted successfully", {
        recipe: {
          title,
          description,
          imageUrl,
          ingredients,
          instructions,
          sourceUrl: parsedUrl.toString(),
          isImported: true,
          cookTime: recipeData.cookTime ? String(recipeData.cookTime).replace(/PT|M/g, " ") + " mins" : "25 mins",
          servings: parseInt(recipeData.recipeYield) || 2,
        },
      });
    }

    // 2. Fallback to OpenGraph / Meta extraction
    const ogTitle = (html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']*)["']/i) || [])[1] ||
      (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] ||
      "Imported Web Recipe";

    const ogDesc = (html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i) || [])[1] || "";
    const ogImage = (html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']*)["']/i) || [])[1] || "/assets/my-recipes/dish_creamy_pasta.png";

    return ApiResponse.success(res, 200, "Recipe metadata extracted", {
      recipe: {
        title: ogTitle.trim(),
        description: ogDesc.trim(),
        imageUrl: ogImage,
        ingredients: [{ name: "Ingredients from " + parsedUrl.hostname, measure: "As needed" }],
        instructions: [{ stepNumber: 1, instruction: "View original recipe details at " + parsedUrl.toString() }],
        sourceUrl: parsedUrl.toString(),
        isImported: true,
        cookTime: "25 mins",
        servings: 2,
      },
    });
  } catch (err) {
    throw ApiError.badRequest(`Could not import recipe from URL: ${err.message}`);
  }
});
