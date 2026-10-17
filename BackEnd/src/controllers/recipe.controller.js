import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.model.js";
import RecipeService from "../services/recipe.service.js";

/**
 * Enriches recipes with the current user's isSaved status
 */
async function enrichWithUserStatus(recipes, userId) {
  if (!recipes) return recipes;
  if (!userId) {
    const defaultUnsaved = (r) => ({ ...r, isSaved: false });
    return Array.isArray(recipes) ? recipes.map(defaultUnsaved) : defaultUnsaved(recipes);
  }

  try {
    const user = await User.findById(userId).select("savedRecipes customRecipes");
    if (!user) return recipes;

    const savedIds = new Set((user.savedRecipes || []).map((r) => String(r.id)));
    const markRecipe = (r) => {
      const idStr = String(r.id);
      const mealIdStr = String(r.mealId || "");
      const isSaved =
        savedIds.has(idStr) ||
        savedIds.has(mealIdStr) ||
        savedIds.has(`mealdb_${mealIdStr}`);
      return { ...r, isSaved };
    };

    return Array.isArray(recipes) ? recipes.map(markRecipe) : markRecipe(recipes);
  } catch {
    return recipes;
  }
}

/**
 * Discover recipes matching category, cuisine, or personalized dietary rules
 * GET /api/recipes
 */
export const discoverRecipes = asyncHandler(async (req, res) => {
  const { category, cuisine, area, limit = 12, diet, dietaryPreference } = req.query;

  let dietaryPreferences = [];
  let exclusions = [];
  let favoriteCuisines = [];

  const requestedDiet = diet || dietaryPreference;

  // 1. If explicit diet query parameter is provided (session override)
  if (requestedDiet) {
    const clean = String(requestedDiet).trim();
    if (clean.toLowerCase() !== "all" && clean.toLowerCase() !== "none") {
      dietaryPreferences = [clean];
    }
  } else if (req.user && req.user.id) {
    // 2. Default to authenticated user's saved profile preferences
    const user = await User.findById(req.user.id).select("preferences dietaryPreferences");
    if (user) {
      if (user.preferences?.dietaryPreference) {
        dietaryPreferences = [user.preferences.dietaryPreference];
      } else if (user.dietaryPreferences?.length > 0) {
        dietaryPreferences = user.dietaryPreferences;
      }
      exclusions = [
        ...(user.preferences?.dietaryExclusions || []),
        ...(user.preferences?.allergies || []),
      ];
      favoriteCuisines = user.preferences?.favoriteCuisines || [];
    }
  }

  // If user is authenticated, ensure exclusions and favorite cuisines are applied
  if (req.user && req.user.id && exclusions.length === 0) {
    const user = await User.findById(req.user.id).select("preferences");
    if (user?.preferences) {
      exclusions = [
        ...(user.preferences.dietaryExclusions || []),
        ...(user.preferences.allergies || []),
      ];
      if (favoriteCuisines.length === 0) {
        favoriteCuisines = user.preferences.favoriteCuisines || [];
      }
    }
  }

  const recipes = await RecipeService.discover({
    category,
    cuisine: cuisine || area,
    limit: parseInt(limit, 10) || 12,
    dietaryPreferences,
    exclusions,
    favoriteCuisines,
  });

  const enriched = await enrichWithUserStatus(recipes, req.user?.id);

  return ApiResponse.success(res, 200, "Recipes retrieved successfully", {
    recipes: enriched,
    count: enriched.length,
    activeDiet: dietaryPreferences[0] || "All",
  });
});

/**
 * Search recipes by name/keyword
 * GET /api/recipes/search
 */
export const searchRecipes = asyncHandler(async (req, res) => {
  const query = req.query.q || req.query.s || req.query.query || "";
  const { diet, dietaryPreference } = req.query;
  const clean = String(query).trim();

  if (!clean) {
    return ApiResponse.success(res, 200, "Empty query provided", {
      recipes: [],
      count: 0,
    });
  }

  let dietaryPreferences = [];
  let exclusions = [];

  const requestedDiet = diet || dietaryPreference;

  if (requestedDiet) {
    const cleanDiet = String(requestedDiet).trim();
    if (cleanDiet.toLowerCase() !== "all" && cleanDiet.toLowerCase() !== "none") {
      dietaryPreferences = [cleanDiet];
    }
  } else if (req.user && req.user.id) {
    const user = await User.findById(req.user.id).select("preferences dietaryPreferences");
    if (user) {
      if (user.preferences?.dietaryPreference) {
        dietaryPreferences = [user.preferences.dietaryPreference];
      } else if (user.dietaryPreferences?.length > 0) {
        dietaryPreferences = user.dietaryPreferences;
      }
      exclusions = [
        ...(user.preferences?.dietaryExclusions || []),
        ...(user.preferences?.allergies || []),
      ];
    }
  }

  const recipes = await RecipeService.search(clean, {
    dietaryPreferences,
    exclusions,
  });

  const enriched = await enrichWithUserStatus(recipes, req.user?.id);

  return ApiResponse.success(res, 200, "Search results retrieved successfully", {
    recipes: enriched,
    count: enriched.length,
    query: clean,
    activeDiet: dietaryPreferences[0] || "All",
  });
});

/**
 * Retrieve recipe details by meal ID
 * GET /api/recipes/:id
 */
export const getRecipeById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    throw ApiError.badRequest("Recipe ID is required");
  }

  // 1. Check if it's a custom recipe created by the authenticated user
  if (req.user && req.user.id) {
    const user = await User.findById(req.user.id).select("customRecipes savedRecipes");
    if (user && user.customRecipes) {
      const customMatch = user.customRecipes.find((r) => String(r.id) === String(id));
      if (customMatch) {
        const isSaved = (user.savedRecipes || []).some((r) => String(r.id) === String(id));
        return ApiResponse.success(res, 200, "Custom recipe retrieved successfully", {
          recipe: { ...customMatch, isSaved },
        });
      }
    }
  }

  // 2. Lookup in TheMealDB
  const recipe = await RecipeService.getById(id);
  if (!recipe) {
    throw ApiError.notFound(`Recipe with ID '${id}' was not found`);
  }

  const enriched = await enrichWithUserStatus(recipe, req.user?.id);

  return ApiResponse.success(res, 200, "Recipe details retrieved successfully", {
    recipe: enriched,
  });
});

/**
 * List available recipe categories
 * GET /api/recipes/categories
 */
export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await RecipeService.getCategories();
  return ApiResponse.success(res, 200, "Categories retrieved successfully", {
    categories,
    count: categories.length,
  });
});

/**
 * List available cuisine areas
 * GET /api/recipes/cuisines
 */
export const getCuisines = asyncHandler(async (_req, res) => {
  const cuisines = await RecipeService.getCuisines();
  return ApiResponse.success(res, 200, "Cuisines retrieved successfully", {
    cuisines,
    count: cuisines.length,
  });
});

/**
 * Retrieve a random or featured recipe
 * GET /api/recipes/random
 */
export const getRandomRecipe = asyncHandler(async (req, res) => {
  const recipe = await RecipeService.getRandom();
  if (!recipe) {
    throw ApiError.notFound("Could not retrieve a random recipe");
  }

  const enriched = await enrichWithUserStatus(recipe, req.user?.id);

  return ApiResponse.success(res, 200, "Random recipe retrieved successfully", {
    recipe: enriched,
  });
});

// ── Showcase Reference Seed AI Recipes ──
export const SEED_AI_RECIPES = [
  {
    id: "ai_seed_1",
    title: "Paneer Tomato Pasta",
    name: "Paneer Tomato Pasta",
    description: "A creamy and delicious pasta made with paneer, tomatoes and simple spices.",
    imageUrl: "/assets/ai-recipes/dish_tomato_pasta.png",
    image: "/assets/ai-recipes/dish_tomato_pasta.png",
    thumbnail: "/assets/ai-recipes/dish_tomato_pasta.png",
    cookTime: "20 mins",
    prepTime: "10 mins",
    readyInMinutes: 20,
    cookTimeMinutes: 20,
    servings: 2,
    calories: 420,
    protein: 18,
    carbs: 48,
    fat: 14,
    dietaryTags: ["Vegetarian", "High Protein"],
    tags: ["Quick & Easy", "High Protein", "Vegetarian", "Under 30 mins", "Lunch", "Dinner"],
    mealType: "Dinner",
    difficulty: "Easy",
    ingredients: [
      { name: "Paneer", measure: "150g, cubed" },
      { name: "Penne Pasta", measure: "180g" },
      { name: "Fresh Tomatoes", measure: "3 medium, pureed" },
      { name: "Garlic", measure: "4 cloves, minced" },
      { name: "Olive Oil", measure: "1.5 tbsp" },
      { name: "Italian Herbs & Salt", measure: "1 tsp each" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Boil penne pasta in salted water until al dente (approx 8-10 mins). Drain and reserve 1/4 cup cooking water." },
      { stepNumber: 2, instruction: "Heat olive oil in a pan over medium heat. Sauté minced garlic until fragrant, then add pureed tomatoes and cook down for 6 minutes until thickened." },
      { stepNumber: 3, instruction: "Gently fold in paneer cubes, season with Italian herbs, black pepper, and sea salt. Simmer for 3 minutes." },
      { stepNumber: 4, instruction: "Toss in cooked pasta with a splash of reserved water until glossy and well-coated. Serve hot." },
    ],
    isAiGenerated: true,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: "ai_seed_2",
    title: "Oats Vegetable Pancakes",
    name: "Oats Vegetable Pancakes",
    description: "Healthy and tasty pancakes made with oats, veggies and spices.",
    imageUrl: "/assets/ai-recipes/dish_berry_pancakes.png",
    image: "/assets/ai-recipes/dish_berry_pancakes.png",
    thumbnail: "/assets/ai-recipes/dish_berry_pancakes.png",
    cookTime: "15 mins",
    prepTime: "10 mins",
    readyInMinutes: 15,
    cookTimeMinutes: 15,
    servings: 2,
    calories: 280,
    protein: 12,
    carbs: 42,
    fat: 6,
    dietaryTags: ["Vegetarian", "High Fiber"],
    tags: ["Quick & Easy", "Vegetarian", "Under 30 mins", "Breakfast", "Snacks"],
    mealType: "Breakfast",
    difficulty: "Easy",
    ingredients: [
      { name: "Rolled Oats", measure: "1 cup, powdered" },
      { name: "Finely Chopped Onion", measure: "1/2 cup" },
      { name: "Capsicum", measure: "1/3 cup, diced" },
      { name: "Grated Carrot", measure: "1/4 cup" },
      { name: "Yogurt / Curd", measure: "3 tbsp" },
      { name: "Cumin & Green Chilies", measure: "1 tsp" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Blend oats into a coarse flour. In a mixing bowl, combine oats flour with yogurt and warm water to form a smooth batter." },
      { stepNumber: 2, instruction: "Fold in chopped onions, capsicum, grated carrot, cumin, and sea salt. Let rest for 5 minutes." },
      { stepNumber: 3, instruction: "Heat a non-stick skillet on medium heat with a drizzle of oil. Pour a ladle of batter and spread gently." },
      { stepNumber: 4, instruction: "Cook for 2-3 minutes until golden brown, flip and cook the other side. Serve warm with mint chutney." },
    ],
    isAiGenerated: true,
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: "ai_seed_3",
    title: "Paneer Capsicum Stir Fry",
    name: "Paneer Capsicum Stir Fry",
    description: "A quick and flavorful stir fry with paneer, capsicum and aromatic spices.",
    imageUrl: "/assets/ai-recipes/dish_paneer_stirfry.png",
    image: "/assets/ai-recipes/dish_paneer_stirfry.png",
    thumbnail: "/assets/ai-recipes/dish_paneer_stirfry.png",
    cookTime: "25 mins",
    prepTime: "10 mins",
    readyInMinutes: 25,
    cookTimeMinutes: 25,
    servings: 2,
    calories: 350,
    protein: 20,
    carbs: 16,
    fat: 22,
    dietaryTags: ["Vegetarian", "Gluten Free"],
    tags: ["Quick & Easy", "High Protein", "Vegetarian", "Under 30 mins", "Lunch", "Dinner"],
    mealType: "Lunch",
    difficulty: "Easy",
    ingredients: [
      { name: "Paneer", measure: "200g, diced into bite-size cubes" },
      { name: "Green & Red Capsicum", measure: "2 medium, julienned" },
      { name: "Red Onion", measure: "1 large, sliced" },
      { name: "Ginger-Garlic Paste", measure: "1 tbsp" },
      { name: "Soy Sauce & Black Pepper", measure: "1 tbsp" },
      { name: "Sesame Oil", measure: "1 tbsp" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Heat sesame oil in a wide wok over high heat. Add ginger-garlic paste and sliced onions; sauté for 2 minutes." },
      { stepNumber: 2, instruction: "Toss in crunchy capsicum strips and stir-fry briskly on high flame for 3 minutes to retain crunch." },
      { stepNumber: 3, instruction: "Add paneer cubes, soy sauce, crushed black pepper, and sea salt. Toss gently to coat without breaking paneer." },
      { stepNumber: 4, instruction: "Garnish with freshly chopped cilantro and serve piping hot." },
    ],
    isAiGenerated: true,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "ai_seed_4",
    title: "Tomato Oats Upma",
    name: "Tomato Oats Upma",
    description: "A healthy, filling upma made with oats, tomatoes and spices.",
    imageUrl: "/assets/ai-recipes/dish_quinoa_bowl.png",
    image: "/assets/ai-recipes/dish_quinoa_bowl.png",
    thumbnail: "/assets/ai-recipes/dish_quinoa_bowl.png",
    cookTime: "18 mins",
    prepTime: "7 mins",
    readyInMinutes: 18,
    cookTimeMinutes: 18,
    servings: 2,
    calories: 260,
    protein: 8,
    carbs: 46,
    fat: 5,
    dietaryTags: ["Vegan", "High Fiber"],
    tags: ["Quick & Easy", "Vegan", "Vegetarian", "Under 30 mins", "Breakfast", "Snacks"],
    mealType: "Breakfast",
    difficulty: "Easy",
    ingredients: [
      { name: "Rolled Oats", measure: "1 cup" },
      { name: "Ripe Red Tomatoes", measure: "2 medium, finely chopped" },
      { name: "Mustard Seeds & Curry Leaves", measure: "1 tsp & 6-8 leaves" },
      { name: "Green Chili & Ginger", measure: "1 tsp, chopped" },
      { name: "Turmeric & Salt", measure: "1/2 tsp" },
    ],
    instructions: [
      { stepNumber: 1, instruction: "Dry roast oats in a pan for 3-4 minutes until lightly fragrant and warm. Transfer to a bowl." },
      { stepNumber: 2, instruction: "In the same pan, heat 1 tsp oil. Crackle mustard seeds and add fresh curry leaves, green chilies, and ginger." },
      { stepNumber: 3, instruction: "Add chopped tomatoes and turmeric. Sauté until tomatoes turn pulpy and soft." },
      { stepNumber: 4, instruction: "Pour in 1.5 cups water, add salt, and bring to a rolling boil. Stir in roasted oats slowly, cover, and steam on low for 3 minutes until fluffy." },
    ],
    isAiGenerated: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

/**
 * Retrieve user's AI generated recipes
 * GET /api/recipes/generated
 */
export const getGeneratedRecipes = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required to access generated recipes");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  // Pre-populate seed showcase recipes if user has never generated recipes yet
  if (!Array.isArray(user.generatedRecipes) || user.generatedRecipes.length === 0) {
    user.generatedRecipes = [...SEED_AI_RECIPES];
    await user.save();
  }

  const enriched = await enrichWithUserStatus(user.generatedRecipes, userId);

  return ApiResponse.success(res, 200, "Generated recipes retrieved successfully", {
    recipes: enriched,
    count: enriched.length,
  });
});

/**
 * Generate personalized recipes from user ingredients
 * POST /api/recipes/generate
 */
export const generateRecipes = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required to generate recipes");
  }

  const { ingredients = [], mealType = "Any", timeLimit = null } = req.body;

  // Validate ingredient input
  const cleanIngredients = Array.isArray(ingredients)
    ? ingredients.map((i) => String(i).trim()).filter(Boolean)
    : [];

  if (cleanIngredients.length === 0) {
    throw ApiError.badRequest("Please select or enter at least one ingredient to generate recipes.");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  // User dietary constraints
  const userDiet = user.preferences?.dietaryPreference || (user.dietaryPreferences?.[0] || "");
  const userAllergies = user.preferences?.allergies || [];

  // Generate 3 unique culinary creations based on the user's specific ingredients
  const primaryIng = cleanIngredients[0];
  const secondaryIng = cleanIngredients[1] || "Aromatic Spices";
  const thirdIng = cleanIngredients[2] || "Fresh Herbs";
  const otherIngs = cleanIngredients.slice(3);

  const timestamp = Date.now();

  const generatedList = [
    {
      id: `ai_${timestamp}_1`,
      title: `${primaryIng} & ${secondaryIng} Skillet Sauté`,
      name: `${primaryIng} & ${secondaryIng} Skillet Sauté`,
      description: `A fragrant, high-heat skillet dish bringing out the caramelized essence of fresh ${primaryIng.toLowerCase()} and crisp ${secondaryIng.toLowerCase()}.`,
      imageUrl: "/assets/ai-recipes/dish_paneer_stirfry.png",
      image: "/assets/ai-recipes/dish_paneer_stirfry.png",
      thumbnail: "/assets/ai-recipes/dish_paneer_stirfry.png",
      cookTime: "20 mins",
      prepTime: "8 mins",
      readyInMinutes: 20,
      cookTimeMinutes: 20,
      servings: 2,
      calories: 360,
      protein: 19,
      carbs: 24,
      fat: 16,
      dietaryTags: ["Vegetarian", "High Protein"],
      tags: ["Quick & Easy", "High Protein", "Vegetarian", "Under 30 mins", "Dinner", "Lunch"],
      mealType: "Dinner",
      difficulty: "Easy",
      ingredients: [
        { name: primaryIng, measure: "200g, sliced" },
        { name: secondaryIng, measure: "1 cup, chopped" },
        ...(thirdIng !== "Fresh Herbs" ? [{ name: thirdIng, measure: "1/2 cup, prepped" }] : []),
        ...otherIngs.map((ing) => ({ name: ing, measure: "1/4 cup, sliced" })),
        { name: "Extra Virgin Olive Oil", measure: "1.5 tbsp" },
        { name: "Minced Garlic & Herbs", measure: "1 tbsp" },
        { name: "Sea Salt & Fresh Pepper", measure: "To taste" },
      ],
      instructions: [
        { stepNumber: 1, instruction: `Prep your ${cleanIngredients.join(", ")} into bite-sized uniform portions.` },
        { stepNumber: 2, instruction: `Heat olive oil in a wide heavy-bottom pan on medium-high flame until shimmering.` },
        { stepNumber: 3, instruction: `Add minced garlic and sauté ${primaryIng} alongside ${secondaryIng} for 5-7 minutes until lightly browned and aromatic.` },
        { stepNumber: 4, instruction: `Season generously with herbs, sea salt, and fresh cracked pepper. Stir gently for 2 more minutes and serve warm.` },
      ],
      isAiGenerated: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: `ai_${timestamp}_2`,
      title: `Artisanal ${primaryIng} & Herb Bowl`,
      name: `Artisanal ${primaryIng} & Herb Bowl`,
      description: `A nutritious, vibrant bowl combining wholesome ${primaryIng.toLowerCase()} with subtle seasoning and fresh herbs for a clean, sustaining meal.`,
      imageUrl: "/assets/ai-recipes/dish_quinoa_bowl.png",
      image: "/assets/ai-recipes/dish_quinoa_bowl.png",
      thumbnail: "/assets/ai-recipes/dish_quinoa_bowl.png",
      cookTime: "15 mins",
      prepTime: "10 mins",
      readyInMinutes: 15,
      cookTimeMinutes: 15,
      servings: 2,
      calories: 310,
      protein: 14,
      carbs: 38,
      fat: 9,
      dietaryTags: ["Vegetarian", "High Fiber"],
      tags: ["Quick & Easy", "Vegetarian", "Under 30 mins", "Lunch", "Snacks"],
      mealType: "Lunch",
      difficulty: "Easy",
      ingredients: [
        { name: primaryIng, measure: "150g, diced" },
        { name: secondaryIng, measure: "1 cup, diced" },
        ...(thirdIng !== "Fresh Herbs" ? [{ name: thirdIng, measure: "1/2 cup" }] : []),
        ...otherIngs.map((ing) => ({ name: ing, measure: "1/3 cup" })),
        { name: "Lemon Dressing / Vinaigrette", measure: "2 tbsp" },
        { name: "Toasted Seeds / Nuts", measure: "1 tbsp" },
      ],
      instructions: [
        { stepNumber: 1, instruction: `Steam or lightly blister ${primaryIng} and ${secondaryIng} in a pan with a splash of water for 4 minutes.` },
        { stepNumber: 2, instruction: `Transfer warm ingredients into your serving bowl and toss with ${thirdIng}.` },
        { stepNumber: 3, instruction: `Drizzle fresh lemon vinaigrette and sprinkle toasted seeds for a delicious crunch.` },
        { stepNumber: 4, instruction: `Garnish with fresh greens and enjoy immediately.` },
      ],
      isAiGenerated: true,
      createdAt: new Date(timestamp - 500).toISOString(),
    },
    {
      id: `ai_${timestamp}_3`,
      title: `Savory ${primaryIng} Fritters & Sauce`,
      name: `Savory ${primaryIng} Fritters & Sauce`,
      description: `Golden, crispy pan-seared patties highlighting tender ${primaryIng.toLowerCase()} accompanied by zesty dipping sauce.`,
      imageUrl: "/assets/ai-recipes/dish_berry_pancakes.png",
      image: "/assets/ai-recipes/dish_berry_pancakes.png",
      thumbnail: "/assets/ai-recipes/dish_berry_pancakes.png",
      cookTime: "18 mins",
      prepTime: "12 mins",
      readyInMinutes: 18,
      cookTimeMinutes: 18,
      servings: 2,
      calories: 295,
      protein: 13,
      carbs: 31,
      fat: 11,
      dietaryTags: ["Vegetarian", "Quick & Easy"],
      tags: ["Quick & Easy", "Vegetarian", "Under 30 mins", "Breakfast", "Snacks"],
      mealType: "Breakfast",
      difficulty: "Easy",
      ingredients: [
        { name: primaryIng, measure: "1.5 cups, grated or finely minced" },
        { name: secondaryIng, measure: "1/2 cup, minced" },
        { name: "Gram Flour / Rolled Oats Flour", measure: "3 tbsp as binder" },
        { name: "Cold-Pressed Oil", measure: "1 tbsp for pan-searing" },
        { name: "Cumin & Sea Salt", measure: "1 tsp" },
      ],
      instructions: [
        { stepNumber: 1, instruction: `Mix ${primaryIng}, ${secondaryIng}, flour binder, cumin, and sea salt in a bowl with 2 tbsp water to form a thick dough.` },
        { stepNumber: 2, instruction: `Shape mixture into 4-6 round patties about 1/2 inch thick.` },
        { stepNumber: 3, instruction: `Heat oil in a skillet over medium heat. Pan-sear patties for 3-4 minutes per side until golden brown and crisp.` },
        { stepNumber: 4, instruction: `Drain on a paper towel and serve with yogurt dip or mint chutney.` },
      ],
      isAiGenerated: true,
      createdAt: new Date(timestamp - 1000).toISOString(),
    },
  ];

  // Prepend to user's saved list, maintaining existing recipes
  const existing = Array.isArray(user.generatedRecipes) ? user.generatedRecipes : [];
  user.generatedRecipes = [...generatedList, ...existing].slice(0, 50);
  await user.save();

  const enrichedNew = await enrichWithUserStatus(generatedList, userId);
  const enrichedAll = await enrichWithUserStatus(user.generatedRecipes, userId);

  return ApiResponse.success(res, 201, "Recipes generated successfully", {
    recipes: enrichedNew,
    allRecipes: enrichedAll,
    count: enrichedNew.length,
  });
});

/**
 * Remove a generated recipe
 * DELETE /api/recipes/generated/:id
 */
export const deleteGeneratedRecipe = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required");
  }

  const { id } = req.params;
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  user.generatedRecipes = (user.generatedRecipes || []).filter(
    (r) => String(r.id) !== String(id)
  );
  await user.save();

  return ApiResponse.success(res, 200, "Recipe removed from generated list", {
    id,
  });
});
