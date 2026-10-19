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
    recipeCollections: user.recipeCollections || [
      "Breakfast",
      "Lunch",
      "Dinner",
      "Snacks",
      "High Protein",
      "Family Favorites",
    ],
    scanHistory: user.scanHistory || [],
    savedProducts: user.savedProducts || [],
    mealPlan: user.mealPlan || {},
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

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const resolvedImage = imageUrl || image || "/assets/my-recipes/dish_creamy_pasta.png";

  const newRecipe = {
    id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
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
    isSaved: Boolean(isFavorite),
    createdBy: req.user.id,
    createdAt: new Date(),
  };

  if (!user.customRecipes) user.customRecipes = [];
  user.customRecipes.unshift(newRecipe);

  // If marked as favorite, also sync into savedRecipes
  if (newRecipe.isFavorite) {
    if (!user.savedRecipes) user.savedRecipes = [];
    user.savedRecipes.unshift(newRecipe);
    user.markModified("savedRecipes");
  }

  user.markModified("customRecipes");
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

  const resolvedImage = updates.imageUrl || updates.image || user.customRecipes[customIndex].imageUrl;

  const updatedRecipe = {
    ...user.customRecipes[customIndex],
    ...updates,
    id: String(id),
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
    (r) => String(r.id) === String(id)
  );
  if (savedIndex !== -1) {
    user.savedRecipes[savedIndex] = {
      ...user.savedRecipes[savedIndex],
      ...updatedRecipe,
    };
    user.markModified("savedRecipes");
  }

  user.markModified("customRecipes");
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

  const recipeIndex = (user.customRecipes || []).findIndex(
    (r) => String(r.id) === String(id)
  );

  if (recipeIndex === -1) {
    throw ApiError.notFound("Recipe not found or you do not have permission to delete it");
  }

  user.customRecipes.splice(recipeIndex, 1);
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
    collections: user.recipeCollections || [],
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
  user.markModified("recipeCollections");
  await user.save();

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
  user.markModified("recipeCollections");
  await user.save();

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

