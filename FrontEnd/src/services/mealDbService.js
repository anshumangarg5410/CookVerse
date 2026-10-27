/**
 * TheMealDB API Integration & Ingredient-Based Dietary Validation Service
 * Development Base URL: https://www.themealdb.com/api/json/v1/1/
 */

const MEALDB_BASE_URL = "https://www.themealdb.com/api/json/v1/1";

// In-memory cache for full recipe lookups to prevent redundant API requests
const recipeLookupCache = new Map();

// ── Strict Ingredient Blocklists for Dietary Verification ──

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

/**
 * Normalizes and validates ingredient text
 */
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

  // Non-veg categories in TheMealDB
  const meatCategories = ["beef", "chicken", "lamb", "pork", "seafood", "goat"];
  const isMeatCategory = meatCategories.some((mc) => cleanedCategory.includes(mc));

  // 1. Meat & Seafood check
  const hasMeat = isMeatCategory || MEAT_POULTRY_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw)) || cleanedTitle.includes(kw)
  );
  const hasSeafood = cleanedCategory.includes("seafood") || SEAFOOD_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw)) || cleanedTitle.includes(kw)
  );

  const isVegetarian = !hasMeat && !hasSeafood;

  // 2. Dairy & Eggs check
  const hasDairy = DAIRY_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw))
  );
  const hasEgg = EGG_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw))
  );
  const hasHoney = HONEY_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw))
  );

  const isVegan = isVegetarian && !hasDairy && !hasEgg && !hasHoney;
  const isDairyFree = !hasDairy;
  const isEggFree = !hasEgg;

  // 3. Gluten & Nuts
  const hasGluten = GLUTEN_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw))
  );
  const hasNuts = NUT_KEYWORDS.some((kw) =>
    ingTexts.some((ing) => ing.includes(kw))
  );

  // Label designation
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
 * Extracts and cleans ingredient pairs (strIngredient1..20 and strMeasure1..20)
 */
export function extractIngredients(rawMeal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = rawMeal[`strIngredient${i}`];
    const amount = rawMeal[`strMeasure${i}`];

    if (name && typeof name === "string" && name.trim()) {
      ingredients.push({
        id: `ing_mealdb_${rawMeal.idMeal}_${i}`,
        name: name.trim(),
        amount: amount && typeof amount === "string" ? amount.trim() : "",
      });
    }
  }
  return ingredients;
}

/**
 * Normalizes raw TheMealDB meal into standard CookVerse recipe schema
 */
export function normalizeMeal(rawMeal) {
  if (!rawMeal || !rawMeal.idMeal) return null;

  const ingredients = extractIngredients(rawMeal);
  const dietary = verifyDietaryStatus(ingredients, rawMeal.strCategory, rawMeal.strMeal);

  // Derive estimated cooking time intelligently based on category/ingredients
  let timeStr = "25 mins";
  const cat = (rawMeal.strCategory || "").toLowerCase();
  if (cat.includes("dessert") || cat.includes("breakfast")) {
    timeStr = "15-20 mins";
  } else if (cat.includes("pasta") || cat.includes("starter") || cat.includes("side")) {
    timeStr = "20-25 mins";
  } else if (cat.includes("beef") || cat.includes("lamb")) {
    timeStr = "45-60 mins";
  } else if (cat.includes("chicken") || cat.includes("seafood")) {
    timeStr = "30 mins";
  }

  // Parse instructions into steps if structured
  const rawInstructions = rawMeal.strInstructions || "";
  const instructionSteps = rawInstructions
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5)
    .map((step, idx) => ({
      stepNumber: idx + 1,
      instruction: step.replace(/^\d+[.)]\s*/, ""),
    }));

  return {
    id: `mealdb_${rawMeal.idMeal}`,
    mealId: String(rawMeal.idMeal),
    title: rawMeal.strMeal || "Culinary Recipe",
    category: rawMeal.strCategory || "Global",
    cuisine: rawMeal.strArea || "International",
    area: rawMeal.strArea || "International",
    imageUrl: rawMeal.strMealThumb || "",
    image: rawMeal.strMealThumb || "",
    instructions: instructionSteps.length > 0 ? instructionSteps : rawInstructions,
    rawInstructions,
    ingredients,
    tags: rawMeal.strTags
      ? rawMeal.strTags.split(",").map((t) => t.trim()).filter(Boolean)
      : [rawMeal.strArea || "Global", rawMeal.strCategory || "Specialty"],
    time: timeStr,
    servings: 2,
    difficulty: "Medium",
    dietary,
    dietaryLabel: dietary.label,
    sourceUrl: rawMeal.strSource || "",
    youtubeUrl: rawMeal.strYoutube || "",
    isExternal: true,
    provider: "TheMealDB",
  };
}

/**
 * Checks if a recipe strictly matches a user's dietary preferences array
 */
export function matchesUserDiet(recipe, userPreferences = [], exclusions = []) {
  if (!recipe || !recipe.dietary) return false;

  if (userPreferences && userPreferences.length > 0) {
    const prefs = userPreferences.map((p) => p.toLowerCase());

    if (prefs.includes("vegan") && !recipe.dietary.isVegan) {
      return false;
    }
    if (prefs.includes("vegetarian") && !recipe.dietary.isVegetarian) {
      return false;
    }
    if (prefs.includes("eggetarian")) {
      if (!recipe.dietary.isVegetarian && !recipe.ingredients?.some((i) => (i.name || "").toLowerCase().includes("egg"))) {
        return false;
      }
    }
    if (prefs.includes("pescatarian")) {
      const meatCategories = ["beef", "chicken", "lamb", "pork", "goat"];
      const cat = (recipe.category || "").toLowerCase();
      if (meatCategories.some((mc) => cat.includes(mc))) return false;
    }
    if (prefs.includes("dairy free") && !recipe.dietary.isDairyFree) {
      return false;
    }
    if (prefs.includes("gluten free") && !recipe.dietary.isGlutenFree) {
      return false;
    }
    if (prefs.includes("nut free") && !recipe.dietary.isNutFree) {
      return false;
    }
  }

  // Strictly filter out any explicit exclusions and allergens
  if (exclusions && exclusions.length > 0) {
    const ingTexts = (recipe.ingredients || []).map((i) => (i.name || "").toLowerCase());
    const titleText = (recipe.title || "").toLowerCase();
    for (const excl of exclusions) {
      const cleanExcl = excl.trim().toLowerCase();
      if (!cleanExcl) continue;
      if (ingTexts.some((it) => it.includes(cleanExcl)) || titleText.includes(cleanExcl)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Fetches full recipe details by meal ID from TheMealDB (with in-memory cache)
 */
export async function getMealDbRecipeById(mealId) {
  if (!mealId) return null;
  const cleanId = String(mealId).replace("mealdb_", "");

  if (recipeLookupCache.has(cleanId)) {
    return recipeLookupCache.get(cleanId);
  }

  try {
    const res = await fetch(`${MEALDB_BASE_URL}/lookup.php?i=${cleanId}`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const data = await res.json();
    if (data.meals && data.meals.length > 0) {
      const normalized = normalizeMeal(data.meals[0]);
      recipeLookupCache.set(cleanId, normalized);
      return normalized;
    }
    return null;
  } catch (err) {
    console.error(`Error looking up meal ${mealId}:`, err);
    return null;
  }
}

/**
 * Searches TheMealDB by meal name and filters strictly by user dietary preferences
 */
export async function searchMealDb(query, userPreferences = [], exclusions = []) {
  if (!query || !query.trim()) return [];

  try {
    const res = await fetch(`${MEALDB_BASE_URL}/search.php?s=${encodeURIComponent(query.trim())}`);
    if (!res.ok) throw new Error(`Search failed with status ${res.status}`);
    const data = await res.json();
    if (!data.meals || !Array.isArray(data.meals)) return [];

    const normalized = data.meals.map(normalizeMeal).filter(Boolean);
    // Cache looked up recipes
    normalized.forEach((r) => recipeLookupCache.set(r.mealId, r));

    // Strictly enforce user dietary preferences and exclusions
    return normalized.filter((r) => matchesUserDiet(r, userPreferences, exclusions));
  } catch (err) {
    console.error("TheMealDB search error:", err);
    return [];
  }
}

/**
 * Retrieves candidate recipe summaries by category
 */
async function fetchMealsByCategory(category) {
  try {
    const res = await fetch(`${MEALDB_BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.meals || [];
  } catch {
    return [];
  }
}

// Area name mapping for TheMealDB area filter (?a=...)
export const CUISINE_AREA_MAP = {
  indian: ["India", "Indian"],
  italian: ["Italian", "Italy"],
  mexican: ["Mexican", "Mexico"],
  american: ["United States", "American", "USA"],
  chinese: ["Chinese", "China"],
  japanese: ["Japanese", "Japan"],
  thai: ["Thai", "Thailand"],
  mediterranean: ["Greek", "Greece", "Italian", "Spanish"],
  french: ["France", "French"],
};

/**
 * Retrieves candidate recipe summaries by area/cuisine
 */
async function fetchMealsByArea(area) {
  try {
    const res = await fetch(`${MEALDB_BASE_URL}/filter.php?a=${encodeURIComponent(area)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.meals || [];
  } catch {
    return [];
  }
}

/**
 * Bounded Recipe Discovery Strategy:
 * 1. Determines target candidate categories and areas based on user dietary preferences and active filters.
 * 2. Fetches candidate meal summaries.
 * 3. Shuffles & fetches full details in bounded batches (lookup.php).
 * 4. Verifies ingredients strictly against dietary restrictions and active filter criteria.
 * 5. Returns deduplicated, verified recipes.
 */
export async function discoverPersonalizedRecipes(userPreferences = [], options = {}) {
  const {
    limit = 12,
    forceRefresh = false,
    dietType = "All", // "All" | "Vegetarian" | "Vegan" | "Non-Vegetarian"
    cuisine = "All",  // "All" | "Indian" | "Italian" | "Mexican" | "American" | "Chinese" | "Japanese" | "Mediterranean" | "Thai" | "French"
    mealType = "All", // "All" | "Breakfast" | "Lunch" | "Dinner" | "Dessert" | "Snacks"
    cookingTime = "All", // "All" | "quick" | "medium"
    activeFilter = "All", // backward compatibility
    exclusions = [],
    favoriteCuisines = [],
  } = options;

  if (forceRefresh) {
    recipeLookupCache.clear();
  }

  // Resolve effective diet from dietType or legacy activeFilter
  let effectiveDiet = dietType;
  if (effectiveDiet === "All" && ["Vegetarian", "Vegan", "Non-Vegetarian"].includes(activeFilter)) {
    effectiveDiet = activeFilter;
  }

  // Resolve effective mealType from mealType or legacy activeFilter
  let effectiveMeal = mealType;
  if (effectiveMeal === "All" && ["Breakfast", "Lunch", "Dinner", "Dessert"].includes(activeFilter)) {
    effectiveMeal = activeFilter;
  }

  const isVeg =
    effectiveDiet === "Vegetarian" ||
    (effectiveDiet === "All" && userPreferences.some((p) => p.toLowerCase().includes("vegetarian")));
  const isVegan =
    effectiveDiet === "Vegan" ||
    (effectiveDiet === "All" && userPreferences.some((p) => p.toLowerCase().includes("vegan")));

  // Combined candidate collection promises
  const fetchPromises = [];

  // 1. Fetch by Cuisine/Area if specified
  const cleanCuisine = (cuisine || "All").toLowerCase();
  if (cleanCuisine !== "all" && CUISINE_AREA_MAP[cleanCuisine]) {
    const areas = CUISINE_AREA_MAP[cleanCuisine];
    for (const a of areas) {
      fetchPromises.push(fetchMealsByArea(a));
    }
  }

  // 2. Fetch by Category (Meal Type & Diet Type)
  let targetCategories;
  if (effectiveMeal === "Breakfast") {
    targetCategories = ["Breakfast", "Dessert"];
  } else if (effectiveMeal === "Dessert") {
    targetCategories = ["Dessert"];
  } else if (effectiveMeal === "Snacks") {
    targetCategories = ["Side", "Starter"];
  } else if (effectiveMeal === "Lunch" || effectiveMeal === "Dinner") {
    targetCategories = isVegan
      ? ["Vegan", "Vegetarian", "Pasta"]
      : isVeg
      ? ["Vegetarian", "Pasta", "Side"]
      : ["Pasta", "Chicken", "Seafood", "Beef", "Vegetarian"];
  } else if (effectiveDiet === "Vegetarian") {
    targetCategories = ["Vegetarian", "Pasta", "Side", "Breakfast", "Dessert"];
  } else if (effectiveDiet === "Vegan") {
    targetCategories = ["Vegan", "Vegetarian", "Side", "Pasta"];
  } else if (effectiveDiet === "Non-Vegetarian") {
    targetCategories = ["Chicken", "Seafood", "Beef", "Lamb", "Pork"];
  } else {
    // "All" diet
    if (isVegan) {
      targetCategories = ["Vegan", "Vegetarian", "Side", "Pasta", "Breakfast"];
    } else if (isVeg) {
      targetCategories = ["Vegetarian", "Pasta", "Side", "Breakfast", "Dessert"];
    } else {
      targetCategories = ["Vegetarian", "Pasta", "Chicken", "Seafood", "Breakfast", "Dessert"];
    }
  }

  // If no cuisine specified or to broaden candidates, fetch 2-3 categories
  const shuffledCats = [...targetCategories].sort(() => Math.random() - 0.5);
  const numCatsToFetch = cleanCuisine !== "all" ? 2 : 3;
  shuffledCats.slice(0, numCatsToFetch).forEach((cat) => {
    fetchPromises.push(fetchMealsByCategory(cat));
  });

  const summaryGroups = await Promise.all(fetchPromises);

  // Combine and deduplicate candidates
  const candidatePool = [];
  const seenIds = new Set();

  for (const group of summaryGroups) {
    if (Array.isArray(group)) {
      for (const item of group) {
        if (item && item.idMeal && !seenIds.has(item.idMeal)) {
          seenIds.add(item.idMeal);
          candidatePool.push(item);
        }
      }
    }
  }

  // Shuffle candidate pool
  const shuffledCandidates = candidatePool.sort(() => Math.random() - 0.5);

  // Bounded lookup: take candidates and resolve details in parallel batches
  const batchSize = Math.min(shuffledCandidates.length, 30);
  const selectedCandidates = shuffledCandidates.slice(0, batchSize);

  const lookupPromises = selectedCandidates.map((c) => getMealDbRecipeById(c.idMeal));
  const fullRecipes = await Promise.all(lookupPromises);

  // Base verification against dietary exclusions and registered preferences
  let verified = fullRecipes
    .filter(Boolean)
    .filter((recipe) => matchesUserDiet(recipe, userPreferences, exclusions));

  // Filter by effectiveDiet
  if (effectiveDiet === "Vegetarian") {
    verified = verified.filter((r) => r.dietary.isVegetarian);
  } else if (effectiveDiet === "Vegan") {
    verified = verified.filter((r) => r.dietary.isVegan);
  } else if (effectiveDiet === "Non-Vegetarian") {
    verified = verified.filter((r) => !r.dietary.isVegetarian);
  }

  // Filter by cuisine
  if (cleanCuisine !== "all" && CUISINE_AREA_MAP[cleanCuisine]) {
    const areaKeywords = CUISINE_AREA_MAP[cleanCuisine].map((k) => k.toLowerCase());
    const cuisineMatches = verified.filter((r) => {
      const area = (r.area || r.cuisine || "").toLowerCase();
      const title = (r.title || "").toLowerCase();
      return areaKeywords.some((k) => area.includes(k) || title.includes(k));
    });

    // If cuisine filter has matches, use them; otherwise keep verified to avoid empty screen
    if (cuisineMatches.length > 0) {
      verified = cuisineMatches;
    }
  }

  // Filter by mealType
  if (effectiveMeal === "Breakfast") {
    const bf = verified.filter((r) => (r.category || "").toLowerCase().includes("breakfast"));
    if (bf.length > 0) verified = bf;
  } else if (effectiveMeal === "Dessert") {
    const ds = verified.filter((r) => (r.category || "").toLowerCase().includes("dessert"));
    if (ds.length > 0) verified = ds;
  } else if (effectiveMeal === "Snacks") {
    const sn = verified.filter((r) => {
      const cat = (r.category || "").toLowerCase();
      return cat.includes("side") || cat.includes("starter") || cat.includes("snack");
    });
    if (sn.length > 0) verified = sn;
  }

  // Filter by cookingTime
  if (cookingTime === "quick") {
    const quickMatches = verified.filter((r) => {
      const t = (r.time || "").toLowerCase();
      return t.includes("15") || t.includes("20") || t.includes("25") || t.includes("< 30");
    });
    if (quickMatches.length > 0) verified = quickMatches;
  }

  // Prioritize user favorite cuisines if set
  if (favoriteCuisines && favoriteCuisines.length > 0 && cleanCuisine === "all") {
    const favSet = new Set(favoriteCuisines.map((c) => c.toLowerCase()));
    verified.sort((a, b) => {
      const aMatches =
        favSet.has((a.cuisine || "").toLowerCase()) || favSet.has((a.area || "").toLowerCase());
      const bMatches =
        favSet.has((b.cuisine || "").toLowerCase()) || favSet.has((b.area || "").toLowerCase());
      if (aMatches && !bMatches) return -1;
      if (!aMatches && bMatches) return 1;
      return 0;
    });
  }

  return verified.slice(0, limit);
}

/**
 * "Surprise Me" Strategy:
 * Retrieves a candidate recipe guaranteed to match the user's dietary preferences
 */
export async function getSurpriseRecipe(userPreferences = []) {
  const isVeg = userPreferences.some((p) => p.toLowerCase().includes("vegetarian"));
  const isVegan = userPreferences.some((p) => p.toLowerCase().includes("vegan"));

  // If user is vegetarian or vegan, do not rely blindly on random.php
  if (isVeg || isVegan) {
    const recipes = await discoverPersonalizedRecipes(userPreferences, {
      limit: 6,
      forceRefresh: true,
      activeFilter: isVegan ? "Vegan" : "Vegetarian",
    });
    if (recipes.length > 0) {
      return recipes[Math.floor(Math.random() * recipes.length)];
    }
  }

  // Try random.php up to 3 times to get a verified match
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${MEALDB_BASE_URL}/random.php`);
      if (res.ok) {
        const data = await res.json();
        if (data.meals && data.meals[0]) {
          const recipe = normalizeMeal(data.meals[0]);
          if (recipe && matchesUserDiet(recipe, userPreferences)) {
            recipeLookupCache.set(recipe.mealId, recipe);
            return recipe;
          }
        }
      }
    } catch (e) {
      console.warn("Random meal attempt error:", e);
    }
  }

  // Fallback to bounded discover
  const fallbackList = await discoverPersonalizedRecipes(userPreferences, { limit: 4 });
  return fallbackList[0] || null;
}
