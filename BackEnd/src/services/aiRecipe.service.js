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

/**
 * Strips code fences, markdown indicators, and extracts raw JSON from Gemini response
 */
function cleanJsonText(rawText) {
  if (!rawText || typeof rawText !== "string") return "{}";
  let cleaned = rawText.trim();

  // Strip ```json ... ``` or ``` ... ```
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }

  // Find the first '{' and last '}'
  const startIdx = cleaned.indexOf("{");
  const endIdx = cleaned.lastIndexOf("}");
  if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }

  return cleaned.trim();
}

/**
 * Validates and normalizes raw Gemini output into CookVerse standardized recipe schema
 */
export function normalizeAiRecipe(rawRecipe, requestedOptions = {}) {
  if (!rawRecipe || typeof rawRecipe !== "object") {
    throw ApiError.internal("Invalid recipe format returned by AI service");
  }

  const title = String(rawRecipe.title || rawRecipe.name || "Chef AI Recipe").trim();
  const description = String(
    rawRecipe.description ||
      `A delicious culinary creation crafted by CookVerse AI.`
  ).trim();

  // 1. Ingredients normalization & validation
  const rawIngredients = Array.isArray(rawRecipe.ingredients)
    ? rawRecipe.ingredients
    : [];

  const ingredients = [];
  const measurements = [];

  rawIngredients.forEach((ing, idx) => {
    let name = "";
    let quantity = null;
    let unit = "";

    if (typeof ing === "string") {
      name = ing.trim();
    } else if (typeof ing === "object" && ing !== null) {
      name = String(ing.name || "").trim();
      if (typeof ing.quantity === "number") {
        quantity = ing.quantity;
      } else if (typeof ing.quantity === "string") {
        const parsed = parseFloat(ing.quantity);
        quantity = isNaN(parsed) ? null : parsed;
      }
      unit = String(ing.unit || ing.measure || "").trim();
    }

    if (name) {
      const amountStr =
        quantity !== null ? `${quantity} ${unit}`.trim() : unit || "as needed";

      ingredients.push({
        id: `ing_ai_${idx + 1}`,
        name,
        quantity,
        unit,
        amount: amountStr,
      });

      measurements.push({
        ingredient: name,
        measurement: amountStr,
      });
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
      "Prepare and wash all ingredients thoroughly.",
      "Heat cooking oil in a pan over medium heat.",
      "Combine ingredients and cook until tender and aromatic.",
      "Season with salt and spices to taste, then serve warm.",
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

  // Always reflect verified status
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
    isSaved: false, // Explicitly false for new previews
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
   * @param {string} [options.dietaryPreference]
   * @param {string} [options.mealType]
   * @param {number} [options.cookingTime]
   * @param {number} [options.servings]
   * @param {string} [options.customInstructions]
   * @param {string} [options.prompt]
   * @returns {Promise<Object>} Generated preview recipe (not saved to database)
   */
  static async generateRecipe(options = {}) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw ApiError.serviceUnavailable(
        "AI Recipe Generation is currently unavailable: GEMINI_API_KEY is not configured on the server."
      );
    }

    const {
      ingredients = [],
      dietaryPreference = "",
      mealType = "Any",
      cookingTime = 25,
      servings = 2,
      customInstructions = "",
      prompt = "",
    } = options;

    const cleanIngredients = Array.isArray(ingredients)
      ? ingredients.map((i) => String(i).trim()).filter(Boolean)
      : [];

    const promptText = `You are an expert master chef and nutritionist for the CookVerse culinary app.
Create a realistic, delicious, gourmet, and step-by-step recipe tailored to these user preferences:

- Available Ingredients: ${cleanIngredients.length > 0 ? cleanIngredients.join(", ") : "User requested open chef creation"}
- Dietary Restrictions / Preferences: ${dietaryPreference || "None specified"}
- Meal Type: ${mealType || "Any"}
- Maximum Cooking Time: ${cookingTime ? `${cookingTime} minutes` : "25 minutes"}
- Servings: ${servings || 2}
- Special Notes / Instructions: ${customInstructions || prompt || "None"}

RULES:
1. If specific ingredients were provided, feature them prominently.
2. Strictly respect any dietary constraints (e.g. Vegetarian must contain NO meat, poultry, or fish; Vegan must also contain NO dairy or eggs; Gluten-Free must contain NO wheat or gluten).
3. Provide realistic preparation and cooking times.
4. Output realistic estimated nutritional values per serving.
5. Return ONLY a single valid JSON object strictly matching this schema with NO markdown fences, commentary, or text:

{
  "title": "string",
  "description": "string",
  "ingredients": [
    {
      "name": "string",
      "quantity": number or null,
      "unit": "string"
    }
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
              temperature: 0.7,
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
            // Model sunset or high demand: try next model in loop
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

        // Validate and normalize output
        const normalized = normalizeAiRecipe(parsed, {
          ingredients: cleanIngredients,
          dietaryPreference,
          mealType,
          cookingTime,
          servings,
        });

        return normalized;
      } catch (err) {
        if (err instanceof ApiError) throw err;
        if (err.name === "AbortError") {
          lastError = ApiError.internal("AI generation request timed out after 18 seconds. Please try again.");
          continue;
        }
        lastError = err;
      }
    }

    // If loop exhausted without success
    console.error("[AiRecipeService Error]", lastError);
    if (lastError instanceof ApiError) throw lastError;
    throw ApiError.internal(
      "Unable to generate recipe with AI at this time. Please try again shortly."
    );
  }
}

export default AiRecipeService;
