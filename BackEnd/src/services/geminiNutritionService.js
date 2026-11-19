/**
 * Gemini Nutrition Intelligence Service for CookVerse
 *
 * Integrates server-side with Google Gemini models using the configured GEMINI_API_KEY.
 *
 * Capabilities:
 * 1. AI-assisted packaging label OCR & nutrient extraction from packaging images
 *    (marks output as unverified AI data; never invents missing nutritional numbers).
 * 2. Plain-language nutritional explanation and goal-aligned food questions.
 *
 * API keys remain strictly on the backend.
 */

import ApiError from "../utils/ApiError.js";

const DEFAULT_VISION_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

const DEFAULT_TEXT_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

/**
 * Strips markdown code blocks and extracts valid JSON
 */
function extractJsonFromText(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  let text = rawText.trim();

  // Strip ```json ... ``` fences
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end >= start) {
    text = text.substring(start, end + 1);
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Extracts packaging nutrition panel, ingredients, and product metadata
 * from an uploaded packaging photo using Gemini Vision.
 */
export async function extractPackagingLabel({ imageBase64, mimeType = "image/jpeg" }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw ApiError.internal("Gemini API key is not configured on the server.");
  }

  if (!imageBase64 || typeof imageBase64 !== "string") {
    throw ApiError.badRequest("Valid base64 image data is required for packaging label analysis.");
  }

  // Strip data URL header if present (e.g., "data:image/jpeg;base64,...")
  let cleanBase64 = imageBase64;
  let detectedMime = mimeType;
  const headerMatch = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (headerMatch) {
    detectedMime = headerMatch[1];
    cleanBase64 = headerMatch[2];
  }

  const promptText = `You are CookVerse's Food Label Extraction Assistant.
Analyze this food packaging image carefully.

CRITICAL RULES:
1. Extract ONLY information that is clearly visible and readable in this image.
2. DO NOT invent, hallucinate, or estimate missing nutritional values or ingredients. If any value is missing or unreadable, set it to null.
3. Distinguish total sugars from added sugars if both appear.
4. Extract ingredients exactly as written on the packaging.
5. Extract allergens listed on the label (e.g. "Contains Wheat, Milk"). Do not guarantee completeness.
6. Provide an honest confidence score ("high", "medium", "low") and describe image readability.

Return your response strictly as valid JSON adhering to this exact schema:
{
  "productName": string or null,
  "brand": string or null,
  "servingSize": string or null,
  "servingSizeGrams": number or null,
  "nutritionPer100g": {
    "calories": number or null,
    "protein": number or null,
    "carbohydrates": number or null,
    "sugar": number or null,
    "addedSugar": number or null,
    "totalFat": number or null,
    "saturatedFat": number or null,
    "fiber": number or null,
    "sodium": number or null,
    "salt": number or null
  },
  "ingredientsText": string or null,
  "declaredAllergens": [string],
  "labels": [string],
  "imageReadability": "clear" | "partially_obscured" | "unreadable",
  "confidence": "high" | "medium" | "low",
  "extractionNotes": string
}`;

  let lastError = null;

  for (const model of DEFAULT_VISION_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptText },
                {
                  inlineData: {
                    mimeType: detectedMime,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1, // Low temperature for high factual precision
          },
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        const errMsg = errorJson.error?.message || response.statusText;
        if (response.status === 404 || response.status === 503) {
          lastError = new Error(`Model ${model} unavailable (${response.status}): ${errMsg}`);
          continue;
        }
        throw ApiError.internal(`AI vision service returned status ${response.status}: ${errMsg}`);
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = extractJsonFromText(rawText);

      if (!parsed) {
        throw ApiError.internal("Failed to parse structured nutrition data from image extraction.");
      }

      return {
        productName: parsed.productName || "Scanned Food Product",
        brand: parsed.brand || "Packaging Extraction",
        servingSize: parsed.servingSize || null,
        servingSizeGrams: parsed.servingSizeGrams || null,
        nutritionPer100g: parsed.nutritionPer100g || {},
        ingredientsText: parsed.ingredientsText || null,
        allergens: parsed.declaredAllergens || [],
        labels: parsed.labels || [],
        source: "AI-assisted packaging extraction (Gemini Vision)",
        isVerified: false,
        confidence: parsed.confidence || "medium",
        imageReadability: parsed.imageReadability || "clear",
        extractionNotes: parsed.extractionNotes || "Information extracted from readable packaging photo.",
      };
    } catch (err) {
      lastError = err;
      if (err.statusCode && err.statusCode !== 503) {
        throw err;
      }
    }
  }

  throw lastError || ApiError.internal("Could not process packaging image through AI vision service.");
}

/**
 * Answers a user's question about a scanned food product in plain, accessible language.
 * Operates like ChatGPT with continuous multi-turn conversational memory and context awareness.
 */
export async function askProductNutritionQuestion({ product, userQuestion, healthGoals = [], chatHistory = [] }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!userQuestion || !userQuestion.trim()) {
    throw ApiError.badRequest("Please provide a question about the scanned food product.");
  }

  const productName = product?.name || product?.productName || product?.product_name || "Food Product";
  const brandName = product?.brand || product?.brands || "Not specified";
  const servingSize = product?.servingSize || product?.serving_size || product?.quantity || "Not specified";

  const cal = product?.nutritionPer100g?.calories ?? product?.nutriments?.energy ?? product?.nutriments?.["energy-kcal"] ?? "Not available";
  const pro = product?.nutritionPer100g?.protein ?? product?.nutriments?.protein ?? product?.nutriments?.proteins ?? "Not available";
  const carb = product?.nutritionPer100g?.carbohydrates ?? product?.nutriments?.carbohydrates ?? "Not available";
  const sug = product?.nutritionPer100g?.sugar ?? product?.nutriments?.sugars ?? "Not available";
  const fat = product?.nutritionPer100g?.totalFat ?? product?.nutriments?.fat ?? "Not available";
  const satFat = product?.nutritionPer100g?.saturatedFat ?? product?.nutriments?.["saturated-fat"] ?? "Not available";
  const sod = product?.nutritionPer100g?.sodium ?? product?.nutriments?.sodium ?? "Not available";
  const fib = product?.nutritionPer100g?.fibre ?? product?.nutriments?.fiber ?? "Not available";

  const ingText = product?.ingredientsText || product?.ingredients || product?.ingredients_text || "Not available";
  const allergensText = Array.isArray(product?.allergens)
    ? product.allergens.join(", ")
    : typeof product?.allergens === "string"
    ? product.allergens
    : "None declared";

  const systemInstructionText = `You are CookVerse's Nutrition Intelligence Assistant — an interactive conversational AI just like ChatGPT, specializing in food packaging, ingredient analysis, and nutrition intelligence.

CURRENT PRODUCT CONTEXT:
- Food Product: ${productName}
- Brand: ${brandName}
- Serving Size: ${servingSize}
- Nutrition per 100g:
  * Calories / Energy: ${cal} kcal
  * Protein: ${pro} g
  * Carbohydrates: ${carb} g (Total Sugar: ${sug} g)
  * Total Fat: ${fat} g (Saturated Fat: ${satFat} g)
  * Sodium: ${sod} mg
  * Dietary Fiber: ${fib} g
- Ingredients: ${ingText}
- Declared Allergens: ${allergensText}

USER HEALTH GOALS:
${healthGoals.length > 0 ? healthGoals.join(", ") : "General healthy eating"}

CONVERSATIONAL RULES (ONE-GO CONTINUOUS CHAT):
1. Continuous Memory: Treat this as an ongoing, one-go conversational chat like ChatGPT. Remember what was discussed previously in this chat and refer back to prior points naturally.
2. Natural Flow: DO NOT repeat a canned greeting or self-introduction (e.g. "Hello! I'm CookVerse's...") on every message. Answer follow-up questions directly and conversationally.
3. Understand Contextual References: If the user says "why?", "is that bad?", "how much can I eat?", "what about its sodium?", or "what should I eat instead?", immediately recognize what "it" or "that" refers to based on the product facts and preceding messages.
4. Objective & Educational: Explain ingredients, additives, sugars, and fats simply and practically without clinical jargon or scaremongering.
5. Formatting: Use markdown (bold highlights, clean bullet points) so the answer is engaging and effortless to read.`;

  // Build alternating multi-turn contents for Gemini
  const contents = [];

  if (Array.isArray(chatHistory) && chatHistory.length > 0) {
    for (const msg of chatHistory) {
      if (!msg || !msg.text || !msg.text.trim()) continue;
      const role = (msg.role === "user" || msg.sender === "user") ? "user" : "model";
      const text = msg.text.trim();

      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        // Merge consecutive messages of same role to avoid Gemini 400 error
        contents[contents.length - 1].parts[0].text += `\n\n${text}`;
      } else {
        contents.push({ role, parts: [{ text }] });
      }
    }
  }

  // Ensure first turn starts with "user"
  if (contents.length > 0 && contents[0].role === "model") {
    contents.unshift({
      role: "user",
      parts: [{ text: `Analyze ${productName} and give me a complete nutrition overview.` }],
    });
  }

  // Append the latest user question
  const currentQuery = userQuestion.trim();
  if (contents.length > 0 && contents[contents.length - 1].role === "user") {
    contents[contents.length - 1].parts[0].text += `\n\n${currentQuery}`;
  } else {
    contents.push({
      role: "user",
      parts: [{ text: currentQuery }],
    });
  }

  let lastError = null;

  for (const model of DEFAULT_TEXT_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstructionText }],
          },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 800,
          },
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        const errMsg = errorJson.error?.message || response.statusText;
        if (response.status === 404 || response.status === 503) {
          lastError = new Error(`Model ${model} unavailable (${response.status}): ${errMsg}`);
          continue;
        }
        // If system_instruction was rejected, retry by embedding system prompt in first user turn
        if (response.status === 400 && errMsg.includes("system_instruction")) {
          const fallbackContents = JSON.parse(JSON.stringify(contents));
          if (fallbackContents[0]) {
            fallbackContents[0].parts[0].text = `${systemInstructionText}\n\n---\n${fallbackContents[0].parts[0].text}`;
          }
          const retryRes = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: fallbackContents,
              generationConfig: { temperature: 0.5, maxOutputTokens: 800 },
            }),
          });
          if (retryRes.ok) {
            const data = await retryRes.json();
            const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (answer) {
              return { answer: answer.trim(), modelUsed: model, productName };
            }
          }
        }
        throw ApiError.internal(`AI service returned error: ${errMsg}`);
      }

      const data = await response.json();
      const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!answer) {
        throw ApiError.internal("Empty response from nutrition intelligence assistant.");
      }

      return {
        answer: answer.trim(),
        modelUsed: model,
        productName,
      };
    } catch (err) {
      lastError = err;
      if (err.statusCode && err.statusCode !== 503) {
        throw err;
      }
    }
  }

  // Graceful fallback if Gemini AI is temporarily throttled or unavailable
  return {
    answer: generateFallbackNutritionAnswer(product, userQuestion, healthGoals, chatHistory),
    modelUsed: "offline-intelligence",
    productName,
  };
}

/**
 * Intelligent rule-based fallback answer when Gemini network is offline
 */
function generateFallbackNutritionAnswer(product, userQuestion = "", healthGoals = [], chatHistory = []) {
  const name = product?.name || product?.productName || "This product";
  const cal = product?.nutritionPer100g?.calories ?? product?.nutriments?.energy ?? product?.nutriments?.["energy-kcal"] ?? "standard";
  const pro = product?.nutritionPer100g?.protein ?? product?.nutriments?.protein ?? 0;
  const carb = product?.nutritionPer100g?.carbohydrates ?? product?.nutriments?.carbohydrates ?? 0;
  const sug = product?.nutritionPer100g?.sugar ?? product?.nutriments?.sugars ?? 0;
  const fat = product?.nutritionPer100g?.totalFat ?? product?.nutriments?.fat ?? 0;
  const satFat = product?.nutritionPer100g?.saturatedFat ?? product?.nutriments?.["saturated-fat"] ?? 0;
  const sod = product?.nutritionPer100g?.sodium ?? product?.nutriments?.sodium ?? 0;
  const ing = product?.ingredientsText || product?.ingredients || "standard packaging ingredients";

  const lowerQ = userQuestion.toLowerCase();

  // If this is a follow-up in an ongoing conversation, provide targeted contextual answers
  if (Array.isArray(chatHistory) && chatHistory.length > 0) {
    if (lowerQ.includes("sodium") || lowerQ.includes("salt")) {
      return `Regarding sodium in **${name}**: It contains **${sod} mg of sodium per 100g**. For reference, the WHO recommends under 2,000 mg/day for adults. Higher sodium in snacks can contribute to water retention, so enjoy it in moderation.`;
    }
    if (lowerQ.includes("sugar") || lowerQ.includes("sweet")) {
      return `Regarding sugar in **${name}**: It contains **${sug}g of total sugar per 100g**. ${Number(sug) > 10 ? "This is a noticeable amount, so it is best kept as an occasional treat." : "This is relatively modest in simple sugars."}`;
    }
    if (lowerQ.includes("fat") || lowerQ.includes("oil")) {
      return `Regarding fats in **${name}**: It contains **${fat}g of total fat** (with **${satFat}g saturated fat**) per 100g. Processed savory snacks frequently use refined vegetable oils (such as palm oil), so keeping portion sizes mindful helps avoid excess saturated fat intake.`;
    }
    if (lowerQ.includes("alternative") || lowerQ.includes("replace") || lowerQ.includes("instead")) {
      return `If you're looking for healthier alternatives to **${name}**, consider: roasted makhana (fox nuts) with olive oil and spices, air-popped popcorn, roasted chickpeas, or vegetable sticks with hummus. These provide satisfying crunch with significantly less saturated fat and sodium!`;
    }
    return `In response to your follow-up about **${name}**: Considering its nutrient density (${cal} kcal, ${pro}g protein, ${fat}g fat), it works best when enjoyed mindfully. Balancing it with high-fiber whole foods throughout the rest of your day will keep you on track with your goals!`;
  }

  // Initial overview
  return `Here is a nutritional overview for **${name}**:\n\n• **Nutritional Profile (per 100g)**: ${cal} kcal, ${pro}g protein, ${carb}g carbohydrates (${sug}g sugars), and ${fat}g fat.\n• **Ingredients**: ${typeof ing === "string" ? ing.slice(0, 250) : "Packaging ingredients"}.\n\nBased on your health goals (${healthGoals.length > 0 ? healthGoals.join(", ") : "general balanced eating"}), ${Number(sug) > 12 ? "it contains notable sugar, so moderate portion sizes are advised." : "this food provides a balanced nutrient ratio suitable for everyday consumption."}\n\nYou can ask more specific questions about ingredients, portions, or fitness alignment anytime!`;
}

/**
 * Heuristic rule-based fallback for estimating nutrition when AI is unavailable/offline
 */
export function getFallbackNutrition(foodName = "", servingSize = "1 serving") {
  const lower = foodName.toLowerCase().trim();

  // Common food heuristics
  if (lower.includes("egg")) {
    return {
      calories: 140,
      protein: 12,
      carbs: 1,
      fat: 10,
      healthVerdict: "healthy",
      notes: "Eggs are an excellent source of high-quality protein and essential choline.",
      source: "fallback",
    };
  }
  if (lower.includes("oat") || lower.includes("oatmeal")) {
    return {
      calories: 160,
      protein: 6,
      carbs: 28,
      fat: 3,
      healthVerdict: "healthy",
      notes: "Rich in soluble dietary fiber (beta-glucan) for heart health and sustained energy.",
      source: "fallback",
    };
  }
  if (lower.includes("chicken") || lower.includes("breast")) {
    return {
      calories: 220,
      protein: 32,
      carbs: 0,
      fat: 4.5,
      healthVerdict: "healthy",
      notes: "Lean source of animal protein with zero carbs.",
      source: "fallback",
    };
  }
  if (lower.includes("rice") || lower.includes("biryani") || lower.includes("pulao")) {
    return {
      calories: 230,
      protein: 4.5,
      carbs: 48,
      fat: 2,
      healthVerdict: "neutral",
      notes: "Good source of complex carbohydrates for daily energy.",
      source: "fallback",
    };
  }
  if (lower.includes("salad") || lower.includes("spinach") || lower.includes("kale")) {
    return {
      calories: 120,
      protein: 4,
      carbs: 10,
      fat: 7,
      healthVerdict: "healthy",
      notes: "Nutrient-dense with high dietary fiber, vitamins, and minerals.",
      source: "fallback",
    };
  }
  if (lower.includes("burger")) {
    return {
      calories: 460,
      protein: 24,
      carbs: 42,
      fat: 22,
      healthVerdict: "caution",
      notes: "High in energy, protein, and saturated fat.",
      source: "fallback",
    };
  }
  if (lower.includes("pizza")) {
    return {
      calories: 290,
      protein: 12,
      carbs: 34,
      fat: 12,
      healthVerdict: "caution",
      notes: "Calorie-dense with moderate carbs and sodium.",
      source: "fallback",
    };
  }
  if (lower.includes("apple") || lower.includes("banana") || lower.includes("fruit")) {
    return {
      calories: 95,
      protein: 1,
      carbs: 24,
      fat: 0.3,
      healthVerdict: "healthy",
      notes: "Naturally sweet with high vitamin C and potassium.",
      source: "fallback",
    };
  }
  if (lower.includes("paneer") || lower.includes("tofu")) {
    return {
      calories: 280,
      protein: 16,
      carbs: 6,
      fat: 22,
      healthVerdict: "healthy",
      notes: "Rich vegetarian protein and calcium source.",
      source: "fallback",
    };
  }

  // Sensible default estimation for 1 standard serving
  return {
    calories: 220,
    protein: 8,
    carbs: 28,
    fat: 8,
    healthVerdict: "neutral",
    notes: `Estimated nutrition for standard serving of ${foodName || "food"}.`,
    source: "fallback",
  };
}

/**
 * Estimates nutritional values (calories, protein, carbs, fat) and a health note
 * for a food/dish name and serving size using Google Gemini.
 */
export async function estimateFoodNutrition({ foodName, servingSize = "1 serving", brand = "" }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const fallback = getFallbackNutrition(foodName, servingSize);

  if (!apiKey) {
    return fallback;
  }

  const promptText = `You are CookVerse's Nutrition Intelligence Assistant.
Estimate the realistic nutritional values for this specific food or meal:
- Food/Dish: "${foodName}"
${brand ? `- Brand: "${brand}"` : ""}
- Serving Size: "${servingSize || "1 serving"}"

CRITICAL INSTRUCTIONS:
1. Estimate total calories (kcal), protein (grams), carbohydrates (grams), and fat (grams) for the stated serving size.
2. Provide a health verdict: "healthy", "neutral", or "caution".
3. Provide a brief 1-sentence helpful nutritional note.
4. Return ONLY valid JSON adhering to this exact schema with numbers (no text or units in numeric fields):
{
  "calories": number,
  "protein": number,
  "carbs": number,
  "fat": number,
  "healthVerdict": "healthy" | "neutral" | "caution",
  "notes": "string"
}`;

  for (const model of DEFAULT_TEXT_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        continue;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = extractJsonFromText(rawText);

      if (parsed && (typeof parsed.calories === "number" || !isNaN(Number(parsed.calories)))) {
        return {
          calories: Math.max(0, Math.round(Number(parsed.calories) || 0)),
          protein: Math.max(0, Math.round((Number(parsed.protein) || 0) * 10) / 10),
          carbs: Math.max(0, Math.round((Number(parsed.carbs) || 0) * 10) / 10),
          fat: Math.max(0, Math.round((Number(parsed.fat) || 0) * 10) / 10),
          healthVerdict: parsed.healthVerdict || "healthy",
          notes: parsed.notes || "Estimated by Gemini AI",
          source: "gemini_ai",
        };
      }
    } catch {
      // Continue to next model or fallback
    }
  }

  return fallback;
}

/**
 * Uses Gemini AI to expand an ingredient or category into all its hidden,
 * chemical, industrial, and derivative names (e.g. sugar -> maltodextrin, dextrose, etc.)
 */
export async function expandIngredientExclusion(ingredientName = "") {
  const clean = String(ingredientName || "").trim().toLowerCase();
  if (!clean) return [];

  // Fallback map for instant matching & offline reliability
  const FALLBACK_EXCLUSION_MAP = {
    sugar: [
      "sugar", "added sugar", "maltodextrin", "dextrose", "high fructose corn syrup", "corn syrup",
      "glucose", "fructose", "sucrose", "maltose", "invert sugar", "cane juice", "cane sugar",
      "molasses", "agave nectar", "brown rice syrup", "isomalt", "sorbitol", "maltitol", "xylitol",
      "syrup", "caramel", "beet sugar", "confectioner's sugar", "treacle", "turbinado", "panela",
      "dextran", "ethyl maltol", "barley malt", "grape sugar", "date sugar", "evaporated cane juice"
    ],
    dairy: [
      "dairy", "milk", "toned milk", "cow milk", "buffalo milk", "whey", "whey protein", "casein",
      "caseinate", "sodium caseinate", "calcium caseinate", "lactose", "butter", "butterfat", "cream",
      "heavy cream", "sour cream", "cheese", "paneer", "ghee", "curd", "yogurt", "milk solids",
      "skimmed milk", "whole milk powder", "buttermilk"
    ],
    "palm oil": [
      "palm oil", "palmitate", "palmolein", "fractionated palm oil", "palm kernel oil",
      "hydrogenated palm oil", "elaeis guineensis", "palm fruit oil", "palmate"
    ],
    gluten: [
      "gluten", "wheat", "wheat flour", "maida", "durum wheat", "semolina", "spelt", "kamut",
      "barley", "rye", "malt", "brewer's yeast", "triticale", "graham flour", "farina"
    ],
    "artificial sweeteners": [
      "aspartame", "sucralose", "acesulfame potassium", "acesulfame-k", "saccharin", "neotame",
      "advantame", "cyclamate", "splenda", "equal", "sweet'n low"
    ],
    preservatives: [
      "sodium benzoate", "potassium sorbate", "bha", "bht", "sodium nitrite", "sodium nitrate",
      "sulfur dioxide", "sulfites", "calcium propionate", "benzoic acid", "sorbic acid"
    ],
    msg: [
      "monosodium glutamate", "msg", "hydrolyzed vegetable protein", "autolyzed yeast", "yeast extract",
      "glutamic acid", "calcium glutamate", "monopotassium glutamate"
    ],
  };

  const directFallback = FALLBACK_EXCLUSION_MAP[clean];

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return directFallback || [clean];
  }

  const promptText = `The user wants to exclude "${clean}" from all food products they consume.
Identify and list all chemical names, hidden packaging aliases, syrups, derivatives, and industrial terms for this ingredient that commonly appear on packaged food ingredient labels (for example: if "sugar", include maltodextrin, high fructose corn syrup, dextrose, glucose, fructose, sucrose, maltose, cane juice, molasses, invert sugar, etc.).
Return ONLY a valid JSON array of lowercase strings. Ensure all entries are lowercase strings without punctuation.`;

  for (const model of DEFAULT_TEXT_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) continue;

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = extractJsonFromText(rawText);

      if (Array.isArray(parsed) && parsed.length > 0) {
        const uniqueList = Array.from(
          new Set([clean, ...parsed.map((item) => String(item).toLowerCase().trim()).filter(Boolean)])
        );
        return uniqueList;
      }
    } catch {
      // Continue to next model or fallback
    }
  }

  return directFallback || [clean];
}

export default {
  extractPackagingLabel,
  askProductNutritionQuestion,
  estimateFoodNutrition,
  getFallbackNutrition,
  expandIngredientExclusion,
};
