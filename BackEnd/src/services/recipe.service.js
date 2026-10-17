/**
 * TheMealDB Recipe Integration & Normalization Service for CookVerse
 * Standardized backend service providing real recipe retrieval, dietary verification,
 * and high-performance in-memory caching.
 */

const MEALDB_BASE_URL = process.env.THEMEALDB_API_URL || "https://www.themealdb.com/api/json/v1/1";
const REQUEST_TIMEOUT_MS = 8000;

// In-memory caches to minimize upstream network traffic
const recipeCache = new Map();
const searchCache = new Map();
let cachedCategories = null;
let cachedCategoriesTime = 0;
let cachedAreas = null;
let cachedAreasTime = 0;

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour for categories/recipes
const SEARCH_CACHE_TTL_MS = 15 * 60 * 1000; // 15 mins for searches

// ── Strict Ingredient Blocklists for Dietary Status Verification ──
const MEAT_POULTRY_KEYWORDS = [
  "beef", "steak", "pork", "bacon", "ham", "prosciutto", "pancetta", "sausage",
  "chorizo", "lamb", "mutton", "veal", "venison", "chicken", "turkey", "duck",
  "goose", "pheasant", "quail", "lard", "tallow", "gelatin", "gelatine", "bone broth",
  "chicken broth", "beef broth", "chicken stock", "beef stock", "meat broth",
  "meat stock", "pepperoni", "salami", "black pudding", "suet", "kidney", "liver",
  "minced beef", "ground beef", "pork chops", "chicken breast", "chicken thigh",
  "oxtail", "ribs", "pork belly", "parma ham", "gammon", "goose fat", "duck fat",
];

const SEAFOOD_KEYWORDS = [
  "fish", "salmon", "tuna", "cod", "haddock", "trout", "halibut", "tilapia",
  "mackerel", "sardine", "sardines", "pilchard", "pilchards", "anchovy", "anchovies",
  "shrimp", "prawn", "prawns", "crab", "lobster", "mussel", "mussels", "clam", "clams",
  "oyster", "oysters", "squid", "octopus", "calamari", "scallop", "scallops", "caviar",
  "fish sauce", "oyster sauce", "bonito", "dashi", "eel", "crayfish", "sea bass",
  "snapper", "monkfish", "kippers", "kipper", "herring", "swordfish", "worcestershire",
  "pollock", "sole", "carp", "perch", "catfish", "roe", "whitefish", "crabmeat", "surimi"
];

const DAIRY_KEYWORDS = [
  "milk", "butter", "cheese", "cream", "cheddar", "parmesan", "mozzarella",
  "ricotta", "feta", "brie", "gouda", "yogurt", "yoghurt", "ghee", "paneer",
  "whey", "casein", "curd", "buttermilk", "heavy cream", "sour cream",
  "cream cheese", "mascarpone", "custard", "condensed milk", "evaporated milk",
];

const EGG_KEYWORDS = [
  "egg", "eggs", "egg yolk", "egg whites", "egg white", "mayonnaise", "mayo",
  "meringue", "albumen",
];

const HONEY_KEYWORDS = ["honey", "honeycomb", "royal jelly"];

const GLUTEN_KEYWORDS = [
  "flour", "wheat", "barley", "rye", "bread", "breadcrumbs", "pasta",
  "spaghetti", "macaroni", "fettuccine", "noodle", "noodles", "couscous",
  "semolina", "tortilla", "puff pastry", "shortcrust", "soy sauce",
];

const NUT_KEYWORDS = [
  "peanut", "peanuts", "almond", "almonds", "walnut", "walnuts", "cashew",
  "cashews", "pecan", "pecans", "pistachio", "pistachios", "hazelnut",
  "hazelnuts", "macadamia", "pine nut", "pine nuts", "peanut butter",
];

function cleanIngredient(text) {
  if (!text || typeof text !== "string") return "";
  return text.toLowerCase().trim();
}

/**
 * Validates full ingredient list against strict dietary categories
 */
export function verifyDietaryStatus(ingredients = [], category = "", title = "") {
  const ingTexts = ingredients.map((i) => cleanIngredient(typeof i === "string" ? i : i.name));
  const cleanedTitle = cleanIngredient(title);
  const cleanedCategory = cleanIngredient(category);

  const meatCategories = ["beef", "chicken", "lamb", "pork", "seafood", "goat"];
  const isMeatCategory = meatCategories.some((mc) => cleanedCategory.includes(mc));

  const hasMeat = isMeatCategory || MEAT_POULTRY_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw)) || cleanedTitle.includes(kw)
  );
  const hasSeafood = cleanedCategory.includes("seafood") || SEAFOOD_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw)) || cleanedTitle.includes(kw)
  );

  const isVegetarian = !hasMeat && !hasSeafood;

  const hasDairy = DAIRY_KEYWORDS.some((kw) => ingTexts.some((ing) => ing.includes(kw)));
  const hasEgg = EGG_KEYWORDS.some((kw) => ingTexts.some((ing) => ing.includes(kw)));
  const hasHoney = HONEY_KEYWORDS.some((kw) => ingTexts.some((ing) => ing.includes(kw)));

  const isVegan = isVegetarian && !hasDairy && !hasEgg && !hasHoney;
  const isDairyFree = !hasDairy;
  const isEggFree = !hasEgg;

  const hasGluten = GLUTEN_KEYWORDS.some((kw) => ingTexts.some((ing) => ing.includes(kw)));
  const hasNuts = NUT_KEYWORDS.some((kw) => ingTexts.some((ing) => ing.includes(kw)));

  let label = "Non-Vegetarian";
  if (isVegan) {
    label = "Vegan";
  } else if (isVegetarian) {
    label = "Vegetarian";
  }

  return {
    isVegetarian,
    isVegan,
    isDairyFree,
    isEggFree,
    isGlutenFree: !hasGluten,
    isNutFree: !hasNuts,
    label,
  };
}

/**
 * Extracts and pairs ingredient with measurement
 */
export function extractIngredients(rawMeal) {
  const ingredients = [];
  const measurements = [];

  for (let i = 1; i <= 20; i++) {
    const name = rawMeal[`strIngredient${i}`];
    const amount = rawMeal[`strMeasure${i}`];

    if (name && typeof name === "string" && name.trim()) {
      const cleanName = name.trim();
      const cleanAmount = amount && typeof amount === "string" ? amount.trim() : "";
      
      ingredients.push({
        id: `ing_${rawMeal.idMeal}_${i}`,
        name: cleanName,
        amount: cleanAmount,
      });

      measurements.push({
        ingredient: cleanName,
        measurement: cleanAmount,
      });
    }
  }

  return { ingredients, measurements };
}

/**
 * Normalizes raw TheMealDB meal into CookVerse shared recipe schema
 */
export function normalizeMeal(rawMeal) {
  if (!rawMeal || !rawMeal.idMeal) return null;

  const { ingredients, measurements } = extractIngredients(rawMeal);
  const dietary = verifyDietaryStatus(ingredients, rawMeal.strCategory, rawMeal.strMeal);

  // Derive estimated cooking time intelligently based on category/ingredients
  let timeStr = "25 mins";
  let cookMinutes = 25;
  let prepMinutes = 10;
  const cat = (rawMeal.strCategory || "").toLowerCase();
  
  if (cat.includes("dessert") || cat.includes("breakfast")) {
    timeStr = "15-20 mins";
    cookMinutes = 15;
    prepMinutes = 5;
  } else if (cat.includes("pasta") || cat.includes("starter") || cat.includes("side")) {
    timeStr = "20-25 mins";
    cookMinutes = 20;
    prepMinutes = 10;
  } else if (cat.includes("beef") || cat.includes("lamb")) {
    timeStr = "45-60 mins";
    cookMinutes = 45;
    prepMinutes = 15;
  } else if (cat.includes("chicken") || cat.includes("seafood")) {
    timeStr = "30 mins";
    cookMinutes = 30;
    prepMinutes = 10;
  }

  // Parse instructions into structured steps
  const rawInstructions = rawMeal.strInstructions || "";
  const instructionSteps = rawInstructions
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5)
    .map((step, idx) => ({
      stepNumber: idx + 1,
      instruction: step.replace(/^\d+[\.\)]\s*/, ""),
    }));

  const tags = rawMeal.strTags
    ? rawMeal.strTags.split(",").map((t) => t.trim()).filter(Boolean)
    : [rawMeal.strArea || "Global", rawMeal.strCategory || "Specialty"].filter(Boolean);

  const cleanMealId = String(rawMeal.idMeal);

  // Derived friendly description
  const topIngs = ingredients.slice(0, 3).map((i) => i.name).join(", ");
  const description =
    `Authentic ${rawMeal.strArea || "global"} ${rawMeal.strCategory || "recipe"}` +
    (topIngs ? ` crafted with ${topIngs}.` : ".");

  return {
    id: `mealdb_${cleanMealId}`,
    mealId: cleanMealId,
    title: rawMeal.strMeal || "Culinary Recipe",
    name: rawMeal.strMeal || "Culinary Recipe",
    description,
    imageUrl: rawMeal.strMealThumb || "",
    thumbnail: rawMeal.strMealThumb || "",
    image: rawMeal.strMealThumb || "",
    category: rawMeal.strCategory || "General",
    area: rawMeal.strArea || "International",
    cuisine: rawMeal.strArea || "International",
    instructions: instructionSteps.length > 0 ? instructionSteps : [{ stepNumber: 1, instruction: rawInstructions }],
    rawInstructions,
    ingredients,
    measurements,
    tags,
    time: timeStr,
    cookTimeMinutes: cookMinutes,
    prepTimeMinutes: prepMinutes,
    calories: 320 + (ingredients.length * 15),
    servings: 2,
    difficulty: ingredients.length > 8 ? "Medium" : "Easy",
    dietary,
    dietaryLabel: dietary.label,
    sourceUrl: rawMeal.strSource || "",
    youtubeUrl: rawMeal.strYoutube || "",
    isExternal: true,
    provider: "TheMealDB",
  };
}

/**
 * Robust fetch wrapper with timeout
 */
async function fetchMealDb(path) {
  const url = `${MEALDB_BASE_URL}${path}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`TheMealDB HTTP error ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Filter recipe against dietary preferences & exclusions
 */
export function matchesDietaryRules(recipe, preferences = [], exclusions = []) {
  if (!recipe || !recipe.dietary) return false;

  if (preferences && preferences.length > 0) {
    const prefs = preferences.map((p) => p.toLowerCase());
    const isExplicitNonVeg = prefs.some((p) => p.includes("non-veg"));

    if (isExplicitNonVeg) {
      // User explicitly filtered for non-vegetarian dishes
      if (recipe.dietary.isVegetarian) return false;
    } else {
      if (prefs.includes("vegan") && !recipe.dietary.isVegan) return false;
      if (prefs.includes("vegetarian") && !recipe.dietary.isVegetarian) return false;
      if (prefs.includes("eggetarian") && !recipe.dietary.isVegetarian) return false;
    }

    if (prefs.includes("dairy free") && !recipe.dietary.isDairyFree) return false;
    if (prefs.includes("gluten free") && !recipe.dietary.isGlutenFree) return false;
    if (prefs.includes("nut free") && !recipe.dietary.isNutFree) return false;
  }

  if (exclusions && exclusions.length > 0) {
    const ingTexts = (recipe.ingredients || []).map((i) => (i.name || "").toLowerCase());
    const titleText = (recipe.title || "").toLowerCase();
    for (const excl of exclusions) {
      const clean = excl.trim().toLowerCase();
      if (!clean) continue;
      if (ingTexts.some((it) => it.includes(clean)) || titleText.includes(clean)) {
        return false;
      }
    }
  }

  return true;
}

export class RecipeService {
  /**
   * Retrieve full recipe by MealDB ID (with caching)
   */
  static async getById(mealId) {
    if (!mealId) return null;
    const cleanId = String(mealId).replace("mealdb_", "");

    // Check in-memory cache
    if (recipeCache.has(cleanId)) {
      const cached = recipeCache.get(cleanId);
      if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return cached.data;
      }
    }

    try {
      const data = await fetchMealDb(`/lookup.php?i=${cleanId}`);
      if (data && data.meals && data.meals.length > 0) {
        const normalized = normalizeMeal(data.meals[0]);
        if (normalized) {
          recipeCache.set(cleanId, { data: normalized, timestamp: Date.now() });
          return normalized;
        }
      }
      return null;
    } catch (err) {
      console.warn(`[RecipeService] Failed to lookup meal ${mealId}:`, err.message);
      return null;
    }
  }

  /**
   * Search TheMealDB recipes by keyword
   */
  static async search(query, options = {}) {
    const cleanQuery = (query || "").trim();
    if (!cleanQuery) return [];

    const cacheKey = cleanQuery.toLowerCase();
    if (searchCache.has(cacheKey)) {
      const cached = searchCache.get(cacheKey);
      if (Date.now() - cached.timestamp < SEARCH_CACHE_TTL_MS) {
        return cached.data;
      }
    }

    try {
      const data = await fetchMealDb(`/search.php?s=${encodeURIComponent(cleanQuery)}`);
      if (!data || !data.meals || !Array.isArray(data.meals)) {
        return [];
      }

      const normalized = data.meals.map(normalizeMeal).filter(Boolean);
      normalized.forEach((r) => {
        recipeCache.set(r.mealId, { data: r, timestamp: Date.now() });
      });

      // Filter by dietary options if specified
      const filtered = normalized.filter((r) =>
        matchesDietaryRules(r, options.dietaryPreferences, options.exclusions)
      );

      searchCache.set(cacheKey, { data: filtered, timestamp: Date.now() });
      return filtered;
    } catch (err) {
      console.warn(`[RecipeService] Search failed for '${cleanQuery}':`, err.message);
      return [];
    }
  }

  /**
   * Fetch all recipe categories
   */
  static async getCategories() {
    if (cachedCategories && Date.now() - cachedCategoriesTime < CACHE_TTL_MS) {
      return cachedCategories;
    }

    try {
      const data = await fetchMealDb("/categories.php");
      if (data && data.categories && Array.isArray(data.categories)) {
        const categories = data.categories.map((c) => ({
          id: c.idCategory,
          name: c.strCategory,
          thumbnail: c.strCategoryThumb,
          description: c.strCategoryDescription,
        }));
        cachedCategories = categories;
        cachedCategoriesTime = Date.now();
        return categories;
      }
    } catch (err) {
      console.warn("[RecipeService] Failed to fetch categories from TheMealDB:", err.message);
    }

    // Default curated fallback categories if network unreachable
    return [
      { id: "1", name: "Vegetarian", thumbnail: "" },
      { id: "2", name: "Pasta", thumbnail: "" },
      { id: "3", name: "Seafood", thumbnail: "" },
      { id: "4", name: "Chicken", thumbnail: "" },
      { id: "5", name: "Breakfast", thumbnail: "" },
      { id: "6", name: "Dessert", thumbnail: "" },
      { id: "7", name: "Side", thumbnail: "" },
      { id: "8", name: "Starter", thumbnail: "" },
    ];
  }

  /**
   * Fetch all cuisine areas
   */
  static async getCuisines() {
    if (cachedAreas && Date.now() - cachedAreasTime < CACHE_TTL_MS) {
      return cachedAreas;
    }

    try {
      const data = await fetchMealDb("/list.php?a=list");
      if (data && data.meals && Array.isArray(data.meals)) {
        const areas = data.meals
          .map((m) => m.strArea)
          .filter((a) => a && a !== "Unknown");
        cachedAreas = areas;
        cachedAreasTime = Date.now();
        return areas;
      }
    } catch (err) {
      console.warn("[RecipeService] Failed to fetch areas from TheMealDB:", err.message);
    }

    return [
      "American", "British", "Chinese", "French", "Indian", "Italian",
      "Japanese", "Mexican", "Mediterranean", "Thai", "Spanish"
    ];
  }

  /**
   * Fetch a random/featured recipe
   */
  static async getRandom() {
    try {
      const data = await fetchMealDb("/random.php");
      if (data && data.meals && data.meals.length > 0) {
        const normalized = normalizeMeal(data.meals[0]);
        if (normalized) {
          recipeCache.set(normalized.mealId, { data: normalized, timestamp: Date.now() });
          return normalized;
        }
      }
      return null;
    } catch (err) {
      console.warn("[RecipeService] Failed to fetch random recipe:", err.message);
      return null;
    }
  }

  /**
   * Discover and explore recipes based on filters, categories, and cuisines
   */
  static async discover(options = {}) {
    const {
      category = "",
      cuisine = "",
      area = "",
      limit = 12,
      dietaryPreferences = [],
      exclusions = [],
      favoriteCuisines = [],
    } = options;

    const targetCuisine = cuisine || area;
    let candidateMeals = [];

    try {
      if (category && category !== "All") {
        const data = await fetchMealDb(`/filter.php?c=${encodeURIComponent(category)}`);
        candidateMeals = data.meals || [];
      } else if (targetCuisine && targetCuisine !== "All") {
        const data = await fetchMealDb(`/filter.php?a=${encodeURIComponent(targetCuisine)}`);
        candidateMeals = data.meals || [];
      } else {
        // Broad discovery across top popular categories
        const isNonVeg = dietaryPreferences.some((p) => p.toLowerCase().includes("non-veg"));
        const isVeg = !isNonVeg && dietaryPreferences.some((p) => p.toLowerCase().includes("veg"));
        const targetCategories = isVeg
          ? ["Vegetarian", "Pasta", "Side", "Breakfast"]
          : isNonVeg
          ? ["Chicken", "Seafood", "Beef", "Lamb", "Pork"]
          : ["Pasta", "Seafood", "Chicken", "Vegetarian", "Breakfast", "Dessert"];
        
        // Shuffle and pick 2 categories
        const picked = targetCategories.sort(() => Math.random() - 0.5).slice(0, 2);
        const groupPromises = picked.map((c) => fetchMealDb(`/filter.php?c=${encodeURIComponent(c)}`));
        const groups = await Promise.all(groupPromises);

        for (const g of groups) {
          if (g && g.meals) {
            candidateMeals.push(...g.meals);
          }
        }
      }
    } catch (err) {
      console.warn("[RecipeService] Discover candidate fetching failed:", err.message);
    }

    if (!candidateMeals || candidateMeals.length === 0) {
      return [];
    }

    // Deduplicate
    const seen = new Set();
    const uniqueCandidates = [];
    for (const m of candidateMeals) {
      if (m && m.idMeal && !seen.has(m.idMeal)) {
        seen.add(m.idMeal);
        uniqueCandidates.push(m);
      }
    }

    // Shuffle and pick batch size
    const shuffled = uniqueCandidates.sort(() => Math.random() - 0.5);
    const batch = shuffled.slice(0, Math.min(shuffled.length, limit * 2));

    // Resolve full details in parallel
    const detailPromises = batch.map((item) => RecipeService.getById(item.idMeal));
    const fullRecipes = await Promise.all(detailPromises);

    const validRecipes = fullRecipes
      .filter(Boolean)
      .filter((r) => matchesDietaryRules(r, dietaryPreferences, exclusions));

    // If favorite cuisines are defined, prioritize them
    if (favoriteCuisines && favoriteCuisines.length > 0) {
      const favSet = new Set(favoriteCuisines.map((c) => c.toLowerCase()));
      validRecipes.sort((a, b) => {
        const aMatches = favSet.has((a.cuisine || "").toLowerCase());
        const bMatches = favSet.has((b.cuisine || "").toLowerCase());
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return 0;
      });
    }

    return validRecipes.slice(0, limit);
  }
}

export default RecipeService;
