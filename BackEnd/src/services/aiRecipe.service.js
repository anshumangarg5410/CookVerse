import ApiError from "../utils/ApiError.js";
import { verifyDietaryStatus } from "./recipe.service.js";

const DEFAULT_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

const DISH_IMAGES = [
  "/assets/ai-recipes/dish_tomato_pasta.png",
  "/assets/ai-recipes/dish_paneer_curry.png",
  "/assets/ai-recipes/dish_quinoa_bowl.png",
  "/assets/ai-recipes/dish_stir_fry.png",
];

// Common pantry staples that must not be hallucinated into strict recipes or instructions
const DISALLOWED_COMMON_STAPLES = [
  "oil",
  "olive oil",
  "vegetable oil",
  "canola oil",
  "coconut oil",
  "sesame oil",
  "butter",
  "ghee",
  "margarine",
  "salt",
  "sea salt",
  "kosher salt",
  "black pepper",
  "peppercorn",
  "pepper",
  "sugar",
  "brown sugar",
  "honey",
  "maple syrup",
  "flour",
  "wheat flour",
  "all-purpose flour",
  "all purpose flour",
  "cornstarch",
  "egg",
  "eggs",
  "egg white",
  "egg yolk",
  "milk",
  "dairy",
  "cream",
  "sour cream",
  "heavy cream",
  "yogurt",
  "cheese",
  "ricotta",
  "parmesan",
  "mozzarella",
  "cheddar",
  "garlic",
  "onion",
  "shallot",
  "soy sauce",
  "vinegar",
  "mayo",
  "mayonnaise",
  "mustard",
  "ketchup",
  "sage",
  "sage leaf",
  "sage leaves",
  "parsley",
  "cilantro",
  "basil",
];

/**
 * Normalizes an ingredient name for flexible semantic comparison:
 * - lowercase, trim
 * - removes parenthetical remarks, punctuation
 * - strips culinary descriptors (e.g. fresh, organic, chopped, powdered, all-purpose, kosher)
 * - basic plural normalization
 */
export function normalizeIngredientName(name) {
  if (!name || typeof name !== "string") return "";
  let cleaned = name.toLowerCase().trim();

  // Strip parenthetical text: e.g. "whey protein powder (vanilla)" -> "whey protein powder"
  cleaned = cleaned.replace(/\([^)]*\)/g, " ");

  // Strip non-alphanumeric (keep spaces)
  cleaned = cleaned.replace(/[^a-z0-9\s]/g, " ");

  // Measurement units / quantity indicators
  const measureWords = new Set([
    "cup", "cups", "tablespoon", "tablespoons", "tbsp", "teaspoon", "teaspoons", "tsp",
    "gram", "grams", "g", "kg", "ml", "liter", "liters", "oz", "ounce", "ounces", "lb", "pound",
    "scoop", "scoops", "pinch", "pinches", "dash", "dashes", "clove", "cloves", "slice", "slices",
    "piece", "pieces", "handful", "handfuls", "bunch", "bunches", "can", "cans", "bottle", "bottles"
  ]);

  // Preparation & marketing descriptors
  const prepDescriptors = new Set([
    "fresh", "freshly", "dried", "dry", "raw", "cooked", "uncooked", "diced", "chopped",
    "minced", "grated", "sliced", "crushed", "ground", "powdered", "organic", "extra", "virgin",
    "all-purpose", "all", "purpose", "whole", "wheat", "warm", "cold", "hot", "boiling", "frozen",
    "melted", "canned", "unsalted", "salted", "kosher", "fine", "coarse", "ripe", "unripe",
    "peeled", "unpeeled", "seeded", "boneless", "skinless", "shredded", "pure", "natural",
    "sweetened", "unsweetened", "low-fat", "non-fat", "full-fat", "lean", "skim", "skimmed",
    "toasted", "roasted", "boiled", "baked", "steamed", "smoked", "optional", "to", "taste",
    "as", "needed"
  ]);

  const words = cleaned.split(/\s+/).filter(Boolean);
  const filteredWords = words.filter(
    (w) => !measureWords.has(w) && !prepDescriptors.has(w) && !/^\d+$/.test(w)
  );

  // Lemmatize common plurals
  const stemmed = filteredWords.map((w) => {
    if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
    if (
      w.endsWith("es") &&
      w.length > 3 &&
      !w.endsWith("ches") &&
      !w.endsWith("shes") &&
      !w.endsWith("sses")
    ) {
      return w.slice(0, -2);
    }
    if (w.endsWith("s") && !w.endsWith("ss") && w.length > 2) return w.slice(0, -1);
    return w;
  });

  return stemmed.join(" ").trim();
}

/**
 * Checks whether a recipe ingredient is traceable to the user's permitted ingredient list.
 */
export function isIngredientPermitted(recipeIngName, permittedList) {
  if (!permittedList || permittedList.length === 0) return false;

  const normalizedRecipe = normalizeIngredientName(recipeIngName);
  if (!normalizedRecipe) return false;

  const recipeTokens = normalizedRecipe.split(/\s+/).filter(Boolean);

  for (const userIng of permittedList) {
    const normalizedUser = normalizeIngredientName(userIng);
    if (!normalizedUser) continue;

    // 1. Exact match
    if (normalizedRecipe === normalizedUser) {
      return true;
    }

    const userTokens = normalizedUser.split(/\s+/).filter(Boolean);

    // 2. Token subset match
    const allUserTokensInRecipe =
      userTokens.length > 0 && userTokens.every((token) => recipeTokens.includes(token));
    if (allUserTokensInRecipe) {
      return true;
    }

    const allRecipeTokensInUser =
      recipeTokens.length > 0 && recipeTokens.every((token) => userTokens.includes(token));
    if (allRecipeTokensInUser) {
      return true;
    }

    // 3. Word-boundary inclusion
    const userRegex = new RegExp(`\\b${normalizedUser}\\b`, "i");
    if (userRegex.test(normalizedRecipe)) {
      return true;
    }

    const recipeRegex = new RegExp(`\\b${normalizedRecipe}\\b`, "i");
    if (recipeRegex.test(normalizedUser)) {
      return true;
    }
  }

  return false;
}

/**
 * Identifies ingredients in a recipe that are NOT in the permitted list.
 */
export function findUnpermittedIngredients(recipeIngredients, permittedList) {
  if (!Array.isArray(recipeIngredients)) return [];
  const unpermitted = [];

  recipeIngredients.forEach((ing) => {
    const name = typeof ing === "string" ? ing : ing?.name;
    if (name && !isIngredientPermitted(name, permittedList)) {
      unpermitted.push(name.trim());
    }
  });

  return unpermitted;
}

/**
 * Scans recipe instructions for unauthorized staple ingredients not in permittedList.
 */
export function findUnpermittedInstructionIngredients(instructions, permittedList) {
  if (!instructions || !Array.isArray(instructions)) return [];
  const violations = new Set();

  const normalizedPermitted = (permittedList || []).map((p) => normalizeIngredientName(p));

  const text = instructions
    .map((inst) => (typeof inst === "string" ? inst : inst.instruction || ""))
    .join(" ")
    .toLowerCase();

  for (const staple of DISALLOWED_COMMON_STAPLES) {
    // Check if the staple is permitted by user
    const isPermitted = normalizedPermitted.some(
      (p) => p === staple || p.includes(staple) || staple.includes(p)
    );
    if (isPermitted) continue;

    // Check if instruction text instructs the use of this unpermitted staple
    const regex = new RegExp(`\\b${staple}\\b`, "i");
    if (regex.test(text)) {
      violations.add(staple);
    }
  }

  return Array.from(violations);
}

/**
 * Evaluates whether supplied ingredients alone can produce a realistic standalone recipe.
 */
export function evaluateIngredientSufficiency(ingredients, customInstructions = "") {
  const cleanList = (ingredients || []).map((i) => String(i).trim()).filter(Boolean);

  if (cleanList.length === 0 && !customInstructions.trim()) {
    return {
      isSufficient: false,
      reason: "Please specify at least one ingredient to generate a recipe.",
      suggestedIngredients: ["Oats", "Eggs", "Milk", "Banana", "Tomato"],
    };
  }

  // Standalone supplements, seasonings, leaveners, and pure condiments
  const STANDALONE_INSUFFICIENT_PATTERNS = [
    /\b(whey|protein\s*powder|casein|collagen|creatine|bcaa)\b/i,
    /\b(baking\s*powder|baking\s*soda|yeast|cornstarch|gelatin)\b/i,
    /\b(salt|black\s*pepper|cumin|turmeric|chili\s*powder|oregano|paprika|cinnamon)\b/i,
    /\b(vanilla\s*extract|almond\s*extract|food\s*coloring)\b/i,
    /\b(cooking\s*spray|olive\s*oil|vegetable\s*oil|vinegar)\b/i,
    /\b(sugar|stevia|monkfruit|sweetener)\b/i,
  ];

  // If only 1 ingredient is provided and it matches a non-standalone pattern
  if (cleanList.length === 1 && !customInstructions.trim()) {
    const single = cleanList[0];
    const isInsufficient = STANDALONE_INSUFFICIENT_PATTERNS.some((pattern) =>
      pattern.test(single)
    );

    if (isInsufficient) {
      if (/protein|whey|collagen|casein/i.test(single)) {
        return {
          isSufficient: false,
          reason:
            "Your selected ingredients may not be sufficient for a practical standalone recipe. Whey protein powder alone has limited standalone culinary uses. Add ingredients such as milk, yogurt, oats, or fruit, or allow CookVerse to suggest additional ingredients.",
          suggestedIngredients: ["Milk", "Rolled Oats", "Banana", "Greek Yogurt", "Peanut Butter"],
        };
      }
      return {
        isSufficient: false,
        reason: `Your selected ingredient "${single}" may not be sufficient for a practical standalone recipe. Add ingredients such as milk, oats, eggs, or vegetables, or allow CookVerse to suggest additional ingredients.`,
        suggestedIngredients: ["Eggs", "Flour", "Milk", "Vegetables", "Rice"],
      };
    }
  }

  return { isSufficient: true };
}

/**
 * Strips code fences, markdown indicators, and extracts raw JSON from Gemini response
 */
function cleanJsonText(rawText) {
  if (!rawText || typeof rawText !== "string") return "{}";
  let cleaned = rawText.trim();

  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }

  const startIdx = cleaned.indexOf("{");
  const endIdx = cleaned.lastIndexOf("}");
  if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }

  return cleaned.trim();
}

/**
 * Validates and normalizes raw Gemini output into CookVerse standardized recipe schema.
 * Separates user-supplied ingredients from additional or optional ingredients.
 */
export function normalizeAiRecipe(rawRecipe, requestedOptions = {}) {
  if (!rawRecipe || typeof rawRecipe !== "object") {
    throw ApiError.internal("Invalid recipe format returned by AI service");
  }

  const ingredientMode =
    requestedOptions.ingredientMode === "allow_additional" ||
    requestedOptions.ingredientMode === "flexible"
      ? "allow_additional"
      : "strict";

  const permittedList = Array.isArray(requestedOptions.ingredients)
    ? requestedOptions.ingredients.map((i) => String(i).trim()).filter(Boolean)
    : [];

  const title = String(rawRecipe.title || rawRecipe.name || "Chef AI Recipe").trim();
  const description = String(
    rawRecipe.description ||
      `A delicious culinary creation crafted by CookVerse AI.`
  ).trim();

  // 1. Ingredients normalization & categorization
  const rawIngredients = Array.isArray(rawRecipe.ingredients)
    ? rawRecipe.ingredients
    : [];

  const ingredients = [];
  const measurements = [];
  const userIngredients = [];
  const additionalIngredients = [];
  const optionalIngredients = [];

  rawIngredients.forEach((ing, idx) => {
    let name = "";
    let quantity = null;
    let unit = "";
    let source = "user";

    if (typeof ing === "string") {
      name = ing.trim();
    } else if (typeof ing === "object" && ing !== null) {
      name = String(ing.name || "").trim();
      if (typeof ing.quantity === "number") {
        quantity = ing.quantity;
      } else if (typeof ing === "string") {
        const parsed = parseFloat(ing.quantity);
        quantity = isNaN(parsed) ? null : parsed;
      }
      unit = String(ing.unit || ing.measure || "").trim();
      source = ing.source || (ing.isOptional ? "optional" : "user");
    }

    if (name) {
      const amountStr =
        quantity !== null ? `${quantity} ${unit}`.trim() : unit || "as needed";

      const isPermitted = isIngredientPermitted(name, permittedList);
      const isUserIngredient = permittedList.length === 0 ? true : isPermitted;
      const isOptional =
        source === "optional" ||
        name.toLowerCase().includes("optional") ||
        (ing && ing.isOptional === true);
      const isAdditional = !isUserIngredient && !isOptional;

      const ingObject = {
        id: `ing_ai_${idx + 1}`,
        name,
        quantity,
        unit,
        amount: amountStr,
        source: isUserIngredient ? "user" : isOptional ? "optional" : "additional",
        isUserIngredient,
        isAdditional,
        isOptional,
      };

      ingredients.push(ingObject);

      measurements.push({
        ingredient: name,
        measurement: amountStr,
      });

      if (isUserIngredient) {
        userIngredients.push(ingObject);
      } else if (isOptional) {
        optionalIngredients.push(ingObject);
      } else {
        additionalIngredients.push(ingObject);
      }
    }
  });

  if (ingredients.length === 0) {
    throw ApiError.internal("AI could not formulate valid ingredients for this request.");
  }

  // 2. Instructions normalization & validation
  let rawInstructionsList = [];
  if (Array.isArray(rawRecipe.instructions)) {
    rawInstructionsList = rawRecipe.instructions
      .map((step) => {
        if (typeof step === "string") return step.trim();
        if (typeof step === "object" && step !== null && step.instruction) {
          return String(step.instruction).trim();
        }
        return "";
      })
      .filter(Boolean);
  } else if (typeof rawRecipe.instructions === "string") {
    rawInstructionsList = rawRecipe.instructions
      .split(/\r?\n/)
      .map((s) => s.replace(/^\d+[\.\)]\s*/, "").trim())
      .filter((s) => s.length > 5);
  }

  if (rawInstructionsList.length === 0) {
    rawInstructionsList = [
      "Prepare all ingredients cleanly.",
      "Combine ingredients according to culinary technique.",
      "Serve fresh and enjoy.",
    ];
  }

  const instructionSteps = rawInstructionsList.map((instruction, idx) => ({
    stepNumber: idx + 1,
    instruction,
  }));

  // 3. Time, Servings & Difficulty
  const prepMinutes = Math.max(
    1,
    parseInt(rawRecipe.preparationTimeMinutes || rawRecipe.prepTimeMinutes, 10) || 10
  );
  const cookMinutes = Math.max(
    1,
    parseInt(
      rawRecipe.cookingTimeMinutes ||
        rawRecipe.cookTimeMinutes ||
        requestedOptions.cookingTime,
      10
    ) || 20
  );
  const servings = Math.max(
    1,
    parseInt(rawRecipe.servings || requestedOptions.servings, 10) || 2
  );

  // 4. Dietary Status Verification & Tagging
  const dietaryVerification = verifyDietaryStatus(ingredients, "", title);

  const rawTags = Array.isArray(rawRecipe.dietaryTags)
    ? rawRecipe.dietaryTags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const verifiedDietaryTags = new Set(rawTags);

  if (dietaryVerification.isVegan) {
    verifiedDietaryTags.add("Vegan");
    verifiedDietaryTags.add("Vegetarian");
  } else if (dietaryVerification.isVegetarian) {
    verifiedDietaryTags.add("Vegetarian");
    verifiedDietaryTags.delete("Vegan");
  } else {
    verifiedDietaryTags.delete("Vegetarian");
    verifiedDietaryTags.delete("Vegan");
    verifiedDietaryTags.add("Non-Vegetarian");
  }

  if (dietaryVerification.isGlutenFree) {
    verifiedDietaryTags.add("Gluten-Free");
  } else {
    verifiedDietaryTags.delete("Gluten-Free");
  }

  if (dietaryVerification.isDairyFree) {
    verifiedDietaryTags.add("Dairy-Free");
  }

  if (dietaryVerification.isNutFree) {
    verifiedDietaryTags.add("Nut-Free");
  }

  const userDietReq = (requestedOptions.dietaryPreference || "").toLowerCase();
  if (userDietReq.includes("protein") || (rawRecipe.nutritionPerServing?.proteinGrams || 0) >= 18) {
    verifiedDietaryTags.add("High-Protein");
  }
  if (userDietReq.includes("indian")) {
    verifiedDietaryTags.add("Indian");
  }

  // 5. Estimated Nutrition
  const rawNutrition = rawRecipe.nutritionPerServing || {};
  const nutritionPerServing = {
    calories:
      typeof rawNutrition.calories === "number"
        ? Math.round(rawNutrition.calories)
        : Math.round(250 + ingredients.length * 20),
    proteinGrams:
      typeof rawNutrition.proteinGrams === "number"
        ? Math.round(rawNutrition.proteinGrams)
        : Math.round(10 + (verifiedDietaryTags.has("High-Protein") ? 15 : 4)),
    carbohydratesGrams:
      typeof rawNutrition.carbohydratesGrams === "number"
        ? Math.round(rawNutrition.carbohydratesGrams)
        : Math.round(25 + ingredients.length * 2),
    fatGrams:
      typeof rawNutrition.fatGrams === "number"
        ? Math.round(rawNutrition.fatGrams)
        : Math.round(8 + ingredients.length * 1.5),
    isEstimated: true,
    estimatedNote: "Estimated by AI culinary analysis; not laboratory tested.",
  };

  const id = `ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const randomDishImg = DISH_IMAGES[Math.floor(Math.random() * DISH_IMAGES.length)];

  return {
    id,
    title,
    name: title,
    description,
    ingredients,
    measurements,
    userIngredients,
    additionalIngredients,
    optionalIngredients,
    hasAdditionalIngredients: additionalIngredients.length > 0,
    ingredientMode,
    canProduceRecipe: true,
    instructions: rawInstructionsList,
    instructionSteps,
    preparationTimeMinutes: prepMinutes,
    cookingTimeMinutes: cookMinutes,
    prepTimeMinutes: prepMinutes,
    cookTimeMinutes: cookMinutes,
    time: `${cookMinutes} mins`,
    servings,
    mealType: requestedOptions.mealType || rawRecipe.mealType || "Dinner",
    difficulty: ingredients.length > 8 || cookMinutes > 35 ? "Medium" : "Easy",
    nutritionPerServing,
    calories: nutritionPerServing.calories,
    protein: nutritionPerServing.proteinGrams,
    carbs: nutritionPerServing.carbohydratesGrams,
    fat: nutritionPerServing.fatGrams,
    dietary: dietaryVerification,
    dietaryLabel: dietaryVerification.label,
    dietaryTags: Array.from(verifiedDietaryTags),
    tags: Array.from(verifiedDietaryTags),
    imageUrl: randomDishImg,
    thumbnail: randomDishImg,
    image: randomDishImg,
    isAiGenerated: true,
    isSaved: false,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Core AI Recipe Generation Service interacting with Google Gemini API
 */
export class AiRecipeService {
  /**
   * Generates a structured culinary recipe using user inputs
   * @param {Object} options
   * @param {string[]} [options.ingredients]
   * @param {string} [options.ingredientMode] "strict" | "allow_additional"
   * @param {string} [options.dietaryPreference]
   * @param {string} [options.mealType]
   * @param {number} [options.cookingTime]
   * @param {number} [options.servings]
   * @param {string} [options.customInstructions]
   * @param {string} [options.prompt]
   * @returns {Promise<Object>} Generated preview recipe or structured insufficiency guidance
   */
  static async generateRecipe(options = {}) {
    const {
      ingredients = [],
      ingredientMode = "strict",
      dietaryPreference = "",
      mealType = "Any",
      cookingTime = 25,
      servings = 2,
      customInstructions = "",
      prompt = "",
    } = options;

    const isStrict =
      ingredientMode === "strict" || ingredientMode === "use_only";

    const cleanIngredients = Array.isArray(ingredients)
      ? ingredients.map((i) => String(i).trim()).filter(Boolean)
      : [];

    // 1. Upfront sufficiency screening in strict mode
    if (isStrict && cleanIngredients.length > 0) {
      const sufficiency = evaluateIngredientSufficiency(
        cleanIngredients,
        customInstructions || prompt
      );

      if (!sufficiency.isSufficient) {
        return {
          canProduceRecipe: false,
          insufficientReason: sufficiency.reason,
          suggestedIngredients: sufficiency.suggestedIngredients || [
            "Milk",
            "Rolled Oats",
            "Banana",
            "Greek Yogurt",
          ],
          recipe: null,
          ingredientMode: "strict",
        };
      }
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw ApiError.serviceUnavailable(
        "AI Recipe Generation is currently unavailable: GEMINI_API_KEY is not configured on the server."
      );
    }

    // 2. Formulate mode-specific prompt instructions
    let modeInstructions = "";
    if (isStrict && cleanIngredients.length > 0) {
      modeInstructions = `CRITICAL INSTRUCTIONS FOR STRICT INGREDIENT USAGE MODE:
- Generate a recipe using exclusively the ingredients supplied by the user: [${cleanIngredients.join(", ")}].
- You are prohibited from introducing any unselected ingredient.
- This restriction includes cooking oil, butter, salt, spices, sauces, garnishes, flour, eggs, dairy products, and all other ingredients.
- Do not assume that common pantry staples are available.
- If the supplied ingredients cannot reasonably produce a recipe, return a structured response indicating that more ingredients are required with "canProduceRecipe": false.
- Never fabricate ingredient availability.
- Every ingredient in the recipe output must be traceable to an explicitly selected ingredient.`;
    } else if (cleanIngredients.length > 0) {
      modeInstructions = `CRITICAL INSTRUCTIONS FOR ALLOW ADDITIONAL INGREDIENTS MODE:
- You may suggest additional ingredients that make the recipe practical, complete, and gourmet.
- However, you MUST clearly categorize ingredients in the output:
  * In the ingredients list, set "source": "user" for ingredients the user already has ([${cleanIngredients.join(", ")}]).
  * Set "source": "additional" for required extra ingredients.
  * Set "source": "optional" for optional toppings, spices, or garnishes.
- Populate "userIngredients", "additionalIngredients", and "optionalIngredients" lists separately.
- Never imply that suggested or additional ingredients are already available to the user.`;
    }

    const promptText = `You are an expert master chef and nutritionist for the CookVerse culinary app.
Create a realistic, delicious, gourmet, and step-by-step recipe tailored to these user preferences:

- Available Ingredients: ${cleanIngredients.length > 0 ? cleanIngredients.join(", ") : "User requested open chef creation"}
- Ingredient Usage Mode: ${isStrict ? "STRICT (USE ONLY MY SELECTED INGREDIENTS)" : "ALLOW ADDITIONAL INGREDIENTS"}
- Dietary Restrictions / Preferences: ${dietaryPreference || "None specified"}
- Meal Type: ${mealType || "Any"}
- Maximum Cooking Time: ${cookingTime ? `${cookingTime} minutes` : "25 minutes"}
- Servings: ${servings || 2}
- Special Notes / Instructions: ${customInstructions || prompt || "None"}

${modeInstructions}

RULES:
1. If the supplied ingredients cannot reasonably produce a realistic, practical, and safe standalone recipe, return:
{
  "canProduceRecipe": false,
  "insufficientReason": "Helpful explanation of why more ingredients are needed and what could be added",
  "suggestedIngredients": ["Ingredient 1", "Ingredient 2", "Ingredient 3"]
}

2. Otherwise, return ONLY a single valid JSON object strictly matching this schema with NO markdown fences, commentary, or extra text:

{
  "canProduceRecipe": true,
  "title": "string",
  "description": "string",
  "ingredients": [
    {
      "name": "string",
      "quantity": number or null,
      "unit": "string",
      "source": "user" | "additional" | "optional"
    }
  ],
  "userIngredients": [
    { "name": "string", "quantity": number or null, "unit": "string" }
  ],
  "additionalIngredients": [
    { "name": "string", "quantity": number or null, "unit": "string" }
  ],
  "optionalIngredients": [
    { "name": "string", "quantity": number or null, "unit": "string" }
  ],
  "instructions": [
    "Step 1 description",
    "Step 2 description"
  ],
  "preparationTimeMinutes": number,
  "cookingTimeMinutes": number,
  "servings": number,
  "nutritionPerServing": {
    "calories": number,
    "proteinGrams": number,
    "carbohydratesGrams": number,
    "fatGrams": number
  },
  "dietaryTags": [
    "string"
  ]
}`;

    let lastError = null;

    // Try models in priority order
    for (const model of DEFAULT_MODELS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 18000);

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: isStrict ? 0.2 : 0.7,
            },
          }),
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const status = response.status;
          const errorJson = await response.json().catch(() => ({}));
          const errMsg = errorJson.error?.message || response.statusText;

          if (status === 429) {
            throw ApiError.tooManyRequests(
              "Gemini API rate limit reached. Please wait a moment and try again."
            );
          }

          if (status === 404 || status === 503) {
            lastError = new Error(`Model ${model} unavailable (${status}): ${errMsg}`);
            continue;
          }

          throw ApiError.internal(`AI service responded with status ${status}: ${errMsg}`);
        }

        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawText) {
          throw ApiError.internal("Empty response received from AI model");
        }

        const cleanedJson = cleanJsonText(rawText);
        let parsed;
        try {
          parsed = JSON.parse(cleanedJson);
        } catch (jsonErr) {
          throw ApiError.internal("Failed to parse structured JSON from AI response.");
        }

        // 3. Handle model explicitly reporting insufficient ingredients
        if (parsed.canProduceRecipe === false) {
          return {
            canProduceRecipe: false,
            insufficientReason:
              parsed.insufficientReason ||
              "Your selected ingredients may not be sufficient for a practical standalone recipe. Add ingredients or allow CookVerse to suggest additional ingredients.",
            suggestedIngredients: Array.isArray(parsed.suggestedIngredients)
              ? parsed.suggestedIngredients
              : ["Milk", "Oats", "Eggs", "Banana"],
            recipe: null,
            ingredientMode: isStrict ? "strict" : "allow_additional",
          };
        }

        // 4. Deterministic validation in strict mode
        if (isStrict && cleanIngredients.length > 0) {
          const unpermittedIngredients = findUnpermittedIngredients(
            parsed.ingredients,
            cleanIngredients
          );

          const unpermittedInstructions = findUnpermittedInstructionIngredients(
            parsed.instructions,
            cleanIngredients
          );

          // If AI hallucinated unpermitted ingredients into ingredients or instructions
          if (
            unpermittedIngredients.length > 0 ||
            unpermittedInstructions.length > 0
          ) {
            const allViolations = Array.from(
              new Set([...unpermittedIngredients, ...unpermittedInstructions])
            );

            return {
              canProduceRecipe: false,
              insufficientReason: `Your selected ingredients (${cleanIngredients.join(
                ", "
              )}) cannot produce this recipe without additional ingredients such as ${allViolations
                .slice(0, 3)
                .join(", ")}. Add these ingredients or switch to 'Allow additional ingredients'.`,
              suggestedIngredients: allViolations.slice(0, 5),
              recipe: null,
              ingredientMode: "strict",
            };
          }
        }

        // 5. Validate and normalize output
        const normalized = normalizeAiRecipe(parsed, {
          ingredients: cleanIngredients,
          ingredientMode: isStrict ? "strict" : "allow_additional",
          dietaryPreference,
          mealType,
          cookingTime,
          servings,
        });

        return {
          canProduceRecipe: true,
          recipe: normalized,
          ingredientMode: isStrict ? "strict" : "allow_additional",
        };
      } catch (err) {
        if (err instanceof ApiError) throw err;
        if (err.name === "AbortError") {
          lastError = ApiError.internal("AI generation request timed out after 18 seconds. Please try again.");
          continue;
        }
        lastError = err;
      }
    }

    console.error("[AiRecipeService Error]", lastError);
    if (lastError instanceof ApiError) throw lastError;
    throw ApiError.internal(
      "Unable to generate recipe with AI at this time. Please try again shortly."
    );
  }
}

export default AiRecipeService;
