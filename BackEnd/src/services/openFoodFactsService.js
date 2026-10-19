/**
 * Open Food Facts Service for CookVerse Backend
 * Integrates with Open Food Facts API v3 to retrieve real product data by barcode,
 * normalize nutritional values per 100g, and extract ingredient & allergen details.
 */

const OFF_API_V3_BASE = "https://world.openfoodfacts.org/api/v3/product";
const USER_AGENT = process.env.OFF_USER_AGENT || "CookVerse - WebApp - Version 1.0 - www.cookverse.app";
const REQUEST_TIMEOUT_MS = 8000;

// In-memory cache with 1-hour TTL to prevent redundant external API calls
const productCache = new Map();
const CACHE_TTL_MS = 60 * 60 * 1000;

/**
 * Clean and format tag strings (e.g. "en:gluten-free" -> "Gluten Free")
 */
function cleanTag(tag) {
  if (!tag || typeof tag !== "string") return null;
  const stripped = tag.replace(/^[a-z]{2}:/, "").replace(/[-_]/g, " ").trim();
  if (!stripped) return null;
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

/**
 * Extract clean list of unique tags from tags array and optional raw text
 */
function extractCleanTags(tags, text) {
  const result = new Set();

  if (Array.isArray(tags)) {
    for (const item of tags) {
      const cleaned = cleanTag(item);
      if (cleaned) result.add(cleaned);
    }
  }

  if (typeof text === "string" && text.trim()) {
    const parts = text.split(/[,;]/);
    for (const part of parts) {
      const cleaned = cleanTag(part);
      if (cleaned) result.add(cleaned);
    }
  }

  return Array.from(result);
}

/**
 * Safely parse a numeric nutritional value and round to specified decimal places.
 * Returns null if the value is missing, empty, or cannot be parsed.
 * Strictly avoids converting null/undefined to zero.
 */
function parseNutritionValue(val, decimals = 1) {
  if (val === null || val === undefined || val === "") {
    return null;
  }
  const num = Number(val);
  if (Number.isNaN(num)) {
    return null;
  }
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

/**
 * Extract calories per 100g with fallback conversion from kJ if necessary
 */
function extractCalories(nutriments) {
  if (!nutriments) return null;

  const energyKcal =
    nutriments["energy-kcal_100g"] ??
    nutriments["energy-kcal"] ??
    nutriments["energy-kcal_value"];

  const parsedKcal = parseNutritionValue(energyKcal, 0);
  if (parsedKcal !== null) return parsedKcal;

  // Fallback: convert energy in kJ to kcal (1 kcal ≈ 4.184 kJ)
  const energyKj = nutriments["energy-kj_100g"] ?? nutriments.energy_100g;
  const parsedKj = parseNutritionValue(energyKj, 0);
  if (parsedKj !== null && parsedKj > 0) {
    return Math.round(parsedKj / 4.184);
  }

  return null;
}

/**
 * Extract salt per 100g with fallback from sodium (salt = sodium * 2.5)
 */
function extractSalt(nutriments) {
  if (!nutriments) return null;

  const directSalt = nutriments.salt_100g ?? nutriments.salt ?? nutriments.salt_value;
  const parsedSalt = parseNutritionValue(directSalt, 2);
  if (parsedSalt !== null) return parsedSalt;

  const sodium = nutriments.sodium_100g ?? nutriments.sodium ?? nutriments.sodium_value;
  const parsedSodium = parseNutritionValue(sodium, 3);
  if (parsedSodium !== null) {
    return Math.round(parsedSodium * 2.5 * 100) / 100;
  }

  return null;
}

/**
 * Normalize Open Food Facts v3 product payload into CookVerse standard product structure
 */
function normalizeOffProduct(rawProduct, barcode) {
  const nut = rawProduct.nutriments || {};

  // 1. PRODUCT DETAILS
  const resolvedBarcode = String(rawProduct.code || barcode).trim();
  const productName = (rawProduct.product_name || rawProduct.product_name_en || "").trim() || null;
  const brand = (rawProduct.brands || "").trim() || null;
  const imageUrl = rawProduct.image_front_url || rawProduct.image_url || null;

  // 2. INGREDIENT INFORMATION
  const ingredientsText =
    (rawProduct.ingredients_text_en || rawProduct.ingredients_text || "").trim() || null;
  const allergens = extractCleanTags(rawProduct.allergens_tags, rawProduct.allergens);
  const labels = extractCleanTags(rawProduct.labels_tags, rawProduct.labels);
  const categories = extractCleanTags(rawProduct.categories_tags, rawProduct.categories);

  // 3. NUTRITION PER 100 GRAMS
  const calories = extractCalories(nut);
  const protein = parseNutritionValue(nut.proteins_100g ?? nut.proteins ?? nut.proteins_value, 1);
  const carbohydrates = parseNutritionValue(
    nut.carbohydrates_100g ?? nut.carbohydrates ?? nut.carbohydrates_value,
    1
  );
  const sugar = parseNutritionValue(nut.sugars_100g ?? nut.sugars ?? nut.sugars_value, 1);
  const totalFat = parseNutritionValue(nut.fat_100g ?? nut.fat ?? nut.fat_value, 1);
  const saturatedFat = parseNutritionValue(
    nut["saturated-fat_100g"] ?? nut["saturated-fat"] ?? nut["saturated-fat_value"],
    1
  );
  const transFat = parseNutritionValue(
    nut["trans-fat_100g"] ?? nut["trans-fat"] ?? nut["trans-fat_value"],
    1
  );
  const fibre = parseNutritionValue(nut.fiber_100g ?? nut.fiber ?? nut.fiber_value, 1);
  const sodiumVal = parseNutritionValue(nut.sodium_100g ?? nut.sodium ?? nut.sodium_value, 3);
  const salt = extractSalt(nut);

  const nutritionPer100g = {
    calories,
    protein,
    carbohydrates,
    sugar,
    totalFat,
    saturatedFat,
    transFat,
    fibre,
    sodium: sodiumVal,
    salt,
  };

  // Backwards-compatible nutriments representation for existing UI components
  const nutriments = {
    energy: calories,
    protein,
    carbohydrates,
    sugars: sugar,
    fat: totalFat,
    saturatedFat,
    transFat,
    fiber: fibre,
    salt,
    sodium: sodiumVal,
  };

  // Basic dietary suitability heuristics based strictly on ingredient & nutrient data
  const textLower = (ingredientsText || "").toLowerCase();
  const hasMeat =
    textLower.includes("chicken") ||
    textLower.includes("beef") ||
    textLower.includes("pork") ||
    textLower.includes("meat") ||
    textLower.includes("gelatin") ||
    textLower.includes("fish") ||
    textLower.includes("prawn");

  const hasDairy =
    allergens.some((a) => a.toLowerCase().includes("milk") || a.toLowerCase().includes("dairy")) ||
    textLower.includes("milk") ||
    textLower.includes("butter") ||
    textLower.includes("cheese") ||
    textLower.includes("whey");

  const hasEggs = allergens.some((a) => a.toLowerCase().includes("egg")) || textLower.includes("egg");
  const hasGluten =
    allergens.some((a) => a.toLowerCase().includes("gluten") || a.toLowerCase().includes("wheat")) ||
    textLower.includes("wheat") ||
    textLower.includes("maida") ||
    textLower.includes("gluten") ||
    textLower.includes("barley");

  const isVegetarian = !hasMeat;
  const isVegan = !hasMeat && !hasDairy && !hasEggs;
  const isGlutenFree = !hasGluten && labels.some((l) => l.toLowerCase().includes("gluten"));

  return {
    barcode: resolvedBarcode,
    name: productName || "Unknown Product",
    productName: productName || "Unknown Product",
    brand: brand || "Unknown Brand",
    imageUrl,
    ingredients: ingredientsText,
    ingredientsText,
    allergens,
    labels,
    categories,
    quantity: rawProduct.quantity || rawProduct.serving_size || null,
    servingSize: rawProduct.serving_size || rawProduct.quantity || "per 100 g",
    source: "Open Food Facts",
    nutritionPer100g,
    nutriments,
    dietary: {
      vegetarian: {
        status: isVegetarian ? "likely_suitable" : "not_suitable",
        label: isVegetarian ? "Vegetarian" : "Non-Vegetarian",
        reason: hasMeat ? "Contains animal meat or gelatin" : "No meat ingredients detected",
      },
      vegan: {
        status: isVegan ? "likely_suitable" : "not_suitable",
        label: isVegan ? "Vegan" : "Not Vegan",
        reason: hasDairy ? "Contains dairy" : hasEggs ? "Contains eggs" : "No animal products detected",
      },
      glutenFree: {
        status: hasGluten ? "not_suitable" : isGlutenFree ? "suitable" : "unknown",
        label: hasGluten ? "Contains Gluten" : isGlutenFree ? "Gluten-Free" : "Review Packaging",
        reason: hasGluten ? "Wheat or gluten ingredients detected" : "Check packaging for certification",
      },
    },
    overallAssessment: {
      level: (sugar && sugar > 20) || (saturatedFat && saturatedFat > 6) ? "moderate" : "good",
      title: (sugar && sugar > 20) || (saturatedFat && saturatedFat > 6) ? "Use in moderation" : "Balanced Profile",
      description:
        (sugar && sugar > 20) || (saturatedFat && saturatedFat > 6)
          ? "Higher in sugar or saturated fats. Enjoy in balance with whole foods."
          : "Nutritional profile appears aligned with everyday nutritional preferences.",
    },
  };
}

export const openFoodFactsService = {
  /**
   * Look up product details from Open Food Facts API v3 by barcode
   * Returns normalized product object or null if not found.
   * Throws operational errors for network or external API failures.
   */
  async getProductByBarcode(barcode) {
    if (!barcode) return null;
    const cleanBarcode = String(barcode).trim();

    // Check in-memory cache first
    const cached = productCache.get(cleanBarcode);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }

    const fields = [
      "code",
      "product_name",
      "product_name_en",
      "brands",
      "image_url",
      "image_front_url",
      "ingredients_text",
      "ingredients_text_en",
      "allergens",
      "allergens_tags",
      "labels",
      "labels_tags",
      "categories",
      "categories_tags",
      "nutriments",
      "quantity",
      "serving_size",
    ].join(",");

    const url = `${OFF_API_V3_BASE}/${encodeURIComponent(cleanBarcode)}.json?fields=${fields}`;

    let response;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      response = await fetch(url, {
        method: "GET",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === "AbortError" || err.name === "TimeoutError";
      const error = new Error(
        isTimeout
          ? "External product API timed out while querying Open Food Facts."
          : "Failed to connect to external product API."
      );
      error.isExternalFailure = true;
      error.statusCode = 502;
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }

    // Handle 404 from external API
    if (response.status === 404) {
      return null;
    }

    // Handle other non-2xx status codes from external API
    if (!response.ok) {
      const error = new Error(`Open Food Facts API returned unexpected status ${response.status}`);
      error.isExternalFailure = true;
      error.statusCode = 502;
      throw error;
    }

    let json;
    try {
      json = await response.json();
    } catch {
      const error = new Error("Invalid JSON response from external product API.");
      error.isExternalFailure = true;
      error.statusCode = 502;
      throw error;
    }

    // OFF v3 can return 200 with status: "failure" or result.id: "product_not_found"
    if (
      !json ||
      json.status === "failure" ||
      json.result?.id === "product_not_found" ||
      !json.product
    ) {
      return null;
    }

    const normalized = normalizeOffProduct(json.product, cleanBarcode);

    // Save in memory cache
    productCache.set(cleanBarcode, { data: normalized, timestamp: Date.now() });

    return normalized;
  },

  /**
   * Helper to clear product cache (useful for testing)
   */
  clearCache() {
    productCache.clear();
  },
};

export default openFoodFactsService;
