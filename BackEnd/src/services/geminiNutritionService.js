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
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
];

const DEFAULT_TEXT_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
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
 */
export async function askProductNutritionQuestion({ product, userQuestion, healthGoals = [] }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw ApiError.internal("Gemini API key is not configured on the server.");
  }

  if (!userQuestion || !userQuestion.trim()) {
    throw ApiError.badRequest("Please provide a question about the scanned food product.");
  }

  const promptText = `You are CookVerse's Nutrition Intelligence Assistant.
A user is inspecting a food product and has a question.

PRODUCT DETAILS:
- Name: ${product.name || "Unknown Product"}
- Brand: ${product.brand || "Unknown Brand"}
- Serving Size: ${product.servingSize || "Not specified"}
- Nutrition per 100g:
  * Calories: ${product.nutritionPer100g?.calories ?? "Not available"} kcal
  * Protein: ${product.nutritionPer100g?.protein ?? "Not available"} g
  * Total Carbohydrates: ${product.nutritionPer100g?.carbohydrates ?? "Not available"} g
  * Total Sugar: ${product.nutritionPer100g?.sugar ?? "Not available"} g
  * Saturated Fat: ${product.nutritionPer100g?.saturatedFat ?? "Not available"} g
  * Sodium: ${product.nutritionPer100g?.sodium ?? "Not available"} mg
  * Dietary Fiber: ${product.nutritionPer100g?.fibre ?? "Not available"} g
- Ingredients: ${product.ingredientsText || product.ingredients || "Not available"}
- Declared Allergens: ${(product.allergens || []).join(", ") || "None declared"}

USER'S HEALTH GOALS:
${healthGoals.length > 0 ? healthGoals.join(", ") : "General healthy eating"}

USER QUESTION:
"${userQuestion.trim()}"

INSTRUCTIONS:
1. Provide an objective, educational, and accessible explanation.
2. DO NOT make clinical or medical diagnoses, prescribe meal plans, or claim a food is universally "toxic" or "100% healthy".
3. Use plain language to explain any complex chemical/additive names in ingredients (e.g. explain that citric acid provides tartness/preservation, or soy lecithin is an emulsifier).
4. If a requested nutrition value is missing, clearly state that the packaging data does not disclose it.
5. Keep your response concise (2-4 brief paragraphs).`;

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
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 600,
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
        productName: product.name,
      };
    } catch (err) {
      lastError = err;
      if (err.statusCode && err.statusCode !== 503) {
        throw err;
      }
    }
  }

  throw lastError || ApiError.internal("Could not get nutrition answer from AI service.");
}

export default {
  extractPackagingLabel,
  askProductNutritionQuestion,
};
