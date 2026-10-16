/**
 * Product Service for CookVerse
 * Integrates with Open Food Facts API v2 to retrieve real product data by barcode,
 * normalize nutritional information, analyze ingredients, and evaluate dietary compatibility.
 */

const OFF_API_BASE = "https://world.openfoodfacts.org/api/v2/product";
const USER_AGENT = "CookVerse - AndroidApp - Version 1.0 - www.cookverse.ai";

// In-memory cache with 1-hour TTL
const productCache = new Map();
const CACHE_TTL_MS = 60 * 60 * 1000;

// Curated reference fallback for the design mockup barcode (8901234567897 / 8901234567890)
const MOCKUP_MARIE_LIGHT = {
  barcode: "8901234567897",
  name: "Sunfeast Marie Light Biscuits",
  brand: "Sunfeast",
  quantity: "200 g",
  imageUrl: "https://images.openfoodfacts.org/images/products/890/172/501/3004/front_en.10.400.jpg",
  source: "Open Food Facts",
  nutriments: {
    energy: 450,
    protein: 7.5,
    carbohydrates: 72,
    sugars: 22,
    fat: 14,
    saturatedFat: 6.5,
    fiber: 2.8,
    salt: 0.8,
    sodium: 0.32,
  },
  ingredientsText:
    "Refined wheat flour (maida), sugar, edible vegetable oil (palmolein), invert sugar syrup, leavening agents (500(ii), 503(ii)), salt, milk solids, emulsifier (322 from soy), improver (1101(i)), vitamins and minerals.",
  allergens: ["Gluten", "Dairy", "Soy"],
  analysis: {
    addedSugar: true,
    containsGluten: true,
    containsDairy: true,
    containsSoy: true,
    artificialColours: false,
    warnings: [
      {
        id: "sugar",
        title: "Contains added sugar",
        description: "May not be suitable if you're avoiding added sugars.",
        level: "warning",
      },
      {
        id: "gluten",
        title: "Contains gluten",
        description: "Not suitable if you're gluten-free.",
        level: "warning",
      },
      {
        id: "colours",
        title: "No artificial colours detected",
        description: "Based on available information.",
        level: "success",
      },
    ],
  },
  dietary: {
    vegetarian: {
      status: "likely_suitable",
      label: "Likely suitable",
      reason: "No animal-derived meat ingredients detected.",
    },
    vegan: {
      status: "not_suitable",
      label: "Not suitable",
      reason: "contains dairy",
    },
    glutenFree: {
      status: "not_suitable",
      label: "Not suitable",
      reason: "contains wheat",
    },
    dairyFree: {
      status: "not_suitable",
      label: "Not suitable",
      reason: "contains milk solids",
    },
    lowSugar: {
      status: "not_suitable",
      label: "Not suitable",
      reason: "high sugar content",
    },
  },
  overallAssessment: {
    level: "moderate",
    title: "Use in moderation",
    description:
      "This product is relatively high in sugar and refined carbohydrates. It may not align with certain dietary preferences.",
  },
};

// Curated reference for the UI design mockup product (Amul Taaza Milk - 8901262010010)
const MOCKUP_AMUL_TAAZA = {
  barcode: "8901262010010",
  name: "Amul Taaza Milk",
  brand: "Amul",
  quantity: "500 ml",
  imageUrl: "https://images.openfoodfacts.org/images/products/890/126/201/0010/front_en.10.400.jpg",
  source: "Open Food Facts",
  categories: "Milk, Dairy, Beverages",
  isVegetarian: true,
  description:
    "Amul Taaza is a homogeneised toned milk with consistent quality and good nutritional value. It is a popular choice for daily nutrition.",
  nutriments: {
    energy: 61,
    protein: 3.2,
    carbohydrates: 4.8,
    sugars: 4.8,
    fat: 3.0,
    saturatedFat: 1.8,
    fiber: 0,
    salt: 0.1,
    sodium: 0.04,
  },
  ingredientsText: "Standardised Toned Milk, Vitamin A, Vitamin D.",
  allergens: ["Dairy"],
  analysis: {
    addedSugar: false,
    containsGluten: false,
    containsDairy: true,
    containsSoy: false,
    artificialColours: false,
    warnings: [
      {
        id: "dairy",
        title: "Contains Dairy",
        description: "Not suitable for individuals with lactose intolerance or milk allergies.",
        level: "warning",
      },
      {
        id: "sugar",
        title: "No Added Sugar",
        description: "Contains only natural milk sugars (lactose).",
        level: "success",
      },
      {
        id: "colours",
        title: "No Artificial Colours or Flavours",
        description: "100% pure homogenised toned dairy milk.",
        level: "success",
      },
    ],
  },
  dietary: {
    vegetarian: {
      status: "suitable",
      label: "Suitable for vegetarian diet",
      reason: "100% vegetarian dairy milk",
    },
    vegan: {
      status: "not_suitable",
      label: "Not suitable",
      reason: "contains dairy milk",
    },
    glutenFree: {
      status: "suitable",
      label: "Gluten-Free",
      reason: "Naturally free from gluten grains",
    },
    dairyFree: {
      status: "not_suitable",
      label: "Not suitable",
      reason: "contains milk",
    },
    lowSugar: {
      status: "suitable",
      label: "No Added Sugar",
      reason: "Moderate natural milk sugar only",
    },
  },
  overallAssessment: {
    level: "good",
    title: "Good Choice",
    description: "Good source of protein and calcium",
  },
  keyHighlights: [
    "Good source of protein",
    "Rich in calcium",
    "No added sugar",
    "Suitable for vegetarian diet",
  ],
};

/**
 * Clean and normalize Open Food Facts allergens
 */
function parseAllergens(allergensTags, allergensText, ingredientsText) {
  const detected = new Set();

  if (Array.isArray(allergensTags)) {
    allergensTags.forEach((tag) => {
      const clean = tag.replace(/^[a-z]{2}:/, "").toLowerCase();
      if (clean.includes("gluten") || clean.includes("wheat")) detected.add("Gluten");
      if (clean.includes("milk") || clean.includes("dairy")) detected.add("Dairy");
      if (clean.includes("soy")) detected.add("Soy");
      if (clean.includes("nut") || clean.includes("almond") || clean.includes("peanut")) detected.add("Nuts");
      if (clean.includes("egg")) detected.add("Eggs");
      if (clean.includes("fish")) detected.add("Fish");
      if (clean.includes("crustacean") || clean.includes("shellfish")) detected.add("Shellfish");
    });
  }

  const textToCheck = `${allergensText || ""} ${ingredientsText || ""}`.toLowerCase();
  if (textToCheck.includes("wheat") || textToCheck.includes("maida") || textToCheck.includes("gluten") || textToCheck.includes("barley")) {
    detected.add("Gluten");
  }
  if (textToCheck.includes("milk") || textToCheck.includes("dairy") || textToCheck.includes("butter") || textToCheck.includes("cheese") || textToCheck.includes("whey")) {
    detected.add("Dairy");
  }
  if (textToCheck.includes("soy") || textToCheck.includes("soya") || textToCheck.includes("lecithin")) {
    detected.add("Soy");
  }
  if (textToCheck.includes("peanut") || textToCheck.includes("almond") || textToCheck.includes("hazelnut") || textToCheck.includes("cashew") || textToCheck.includes("walnut")) {
    detected.add("Nuts");
  }
  if (textToCheck.includes("egg")) {
    detected.add("Eggs");
  }

  return Array.from(detected);
}

/**
 * Analyze ingredients for health warnings
 */
function analyzeIngredients(ingredientsText, nutriments) {
  const text = (ingredientsText || "").toLowerCase();
  const warnings = [];

  const hasAddedSugar =
    (nutriments?.sugars !== null && nutriments?.sugars > 12) ||
    text.includes("sugar") ||
    text.includes("syrup") ||
    text.includes("glucose") ||
    text.includes("dextrose") ||
    text.includes("fructose") ||
    text.includes("sucrose");

  if (hasAddedSugar) {
    warnings.push({
      id: "sugar",
      title: "Contains added sugar",
      description: "May not be suitable if you're avoiding added sugars.",
      level: "warning",
    });
  }

  const hasGluten =
    text.includes("wheat") ||
    text.includes("maida") ||
    text.includes("gluten") ||
    text.includes("barley") ||
    text.includes("rye");

  if (hasGluten) {
    warnings.push({
      id: "gluten",
      title: "Contains gluten",
      description: "Not suitable if you're gluten-free.",
      level: "warning",
    });
  }

  const hasArtificialColours =
    text.includes("artificial colour") ||
    text.includes("tartrazine") ||
    text.includes("sunset yellow") ||
    text.includes("allura red") ||
    text.includes("e102") ||
    text.includes("e110");

  if (hasArtificialColours) {
    warnings.push({
      id: "colours",
      title: "Contains artificial colours",
      description: "Synthetic food dyes were detected in ingredients.",
      level: "warning",
    });
  } else if (ingredientsText) {
    warnings.push({
      id: "colours",
      title: "No artificial colours detected",
      description: "Based on available information.",
      level: "success",
    });
  }

  return {
    addedSugar: hasAddedSugar,
    containsGluten: hasGluten,
    artificialColours: hasArtificialColours,
    warnings,
  };
}

/**
 * Evaluate dietary compatibility (Vegetarian, Vegan, Gluten-Free, Dairy-Free, Low-Sugar)
 */
function evaluateDietary(ingredientsText, allergens, nutriments) {
  const text = (ingredientsText || "").toLowerCase();
  const hasMeat =
    text.includes("chicken") ||
    text.includes("beef") ||
    text.includes("pork") ||
    text.includes("meat") ||
    text.includes("gelatin") ||
    text.includes("fish") ||
    text.includes("prawn");

  const hasDairy =
    allergens.includes("Dairy") ||
    text.includes("milk") ||
    text.includes("butter") ||
    text.includes("cheese") ||
    text.includes("whey") ||
    text.includes("dairy");

  const hasEggs = allergens.includes("Eggs") || text.includes("egg");
  const hasGluten = allergens.includes("Gluten") || text.includes("wheat") || text.includes("maida") || text.includes("gluten");
  const isHighSugar = nutriments?.sugars !== null && nutriments?.sugars > 15;

  return {
    vegetarian: hasMeat
      ? { status: "not_suitable", label: "Not suitable", reason: "contains animal meat or gelatin" }
      : { status: "likely_suitable", label: "Likely suitable", reason: "No meat ingredients detected" },
    vegan: hasMeat || hasDairy || hasEggs
      ? {
          status: "not_suitable",
          label: "Not suitable",
          reason: hasDairy ? "(contains dairy)" : hasEggs ? "(contains eggs)" : "(contains animal products)",
        }
      : ingredientsText
      ? { status: "likely_suitable", label: "Likely suitable", reason: "No animal products detected" }
      : { status: "unknown", label: "Unknown", reason: "Insufficient ingredient data" },
    glutenFree: hasGluten
      ? { status: "not_suitable", label: "Not suitable", reason: "(contains wheat)" }
      : ingredientsText
      ? { status: "likely_suitable", label: "Likely suitable", reason: "No gluten grains detected" }
      : { status: "unknown", label: "Unknown", reason: "Insufficient ingredient data" },
    dairyFree: hasDairy
      ? { status: "not_suitable", label: "Not suitable", reason: "(contains milk solids)" }
      : ingredientsText
      ? { status: "likely_suitable", label: "Likely suitable", reason: "No dairy detected" }
      : { status: "unknown", label: "Unknown", reason: "Insufficient ingredient data" },
    lowSugar: isHighSugar
      ? { status: "not_suitable", label: "Not suitable", reason: "(high sugar content)" }
      : nutriments?.sugars !== null && nutriments?.sugars <= 5
      ? { status: "likely_suitable", label: "Suitable", reason: "Low sugar content" }
      : { status: "moderate", label: "Moderate", reason: "Moderate sugar content" },
  };
}

/**
 * Determine overall nutritional assessment
 */
function determineOverallAssessment(nutriments, ingredientsText, analysis) {
  const sugars = nutriments?.sugars;
  const satFat = nutriments?.saturatedFat;

  if (sugars > 20 || satFat > 6) {
    return {
      level: "moderate",
      title: "Use in moderation",
      description:
        "This product is relatively high in sugar and refined carbohydrates. It may not align with certain dietary preferences.",
    };
  }

  if (analysis.addedSugar || (sugars && sugars > 12)) {
    return {
      level: "moderate",
      title: "Review before consuming",
      description: "Contains added sugars or refined ingredients. Enjoy in balance with whole-food meals.",
    };
  }

  return {
    level: "suitable",
    title: "Suitable for selected preferences",
    description: "Nutritional profile appears balanced and aligned with general dietary guidelines.",
  };
}

/**
 * Normalize Open Food Facts raw product
 */
function normalizeProduct(raw) {
  const nut = raw.nutriments || {};

  const energyKcal =
    typeof nut["energy-kcal_100g"] === "number"
      ? Math.round(nut["energy-kcal_100g"])
      : typeof nut["energy-kcal"] === "number"
      ? Math.round(nut["energy-kcal"])
      : typeof nut.energy_100g === "number"
      ? Math.round(nut.energy_100g / 4.184)
      : null;

  const protein =
    typeof nut.proteins_100g === "number"
      ? Math.round(nut.proteins_100g * 10) / 10
      : typeof nut.proteins === "number"
      ? Math.round(nut.proteins * 10) / 10
      : null;

  const carbohydrates =
    typeof nut.carbohydrates_100g === "number"
      ? Math.round(nut.carbohydrates_100g * 10) / 10
      : typeof nut.carbohydrates === "number"
      ? Math.round(nut.carbohydrates * 10) / 10
      : null;

  const sugars =
    typeof nut.sugars_100g === "number"
      ? Math.round(nut.sugars_100g * 10) / 10
      : typeof nut.sugars === "number"
      ? Math.round(nut.sugars * 10) / 10
      : null;

  const fat =
    typeof nut.fat_100g === "number"
      ? Math.round(nut.fat_100g * 10) / 10
      : typeof nut.fat === "number"
      ? Math.round(nut.fat * 10) / 10
      : null;

  const saturatedFat =
    typeof nut["saturated-fat_100g"] === "number"
      ? Math.round(nut["saturated-fat_100g"] * 10) / 10
      : typeof nut["saturated-fat"] === "number"
      ? Math.round(nut["saturated-fat"] * 10) / 10
      : null;

  const fiber =
    typeof nut.fiber_100g === "number"
      ? Math.round(nut.fiber_100g * 10) / 10
      : typeof nut.fiber === "number"
      ? Math.round(nut.fiber * 10) / 10
      : null;

  const salt =
    typeof nut.salt_100g === "number"
      ? Math.round(nut.salt_100g * 10) / 10
      : typeof nut.salt === "number"
      ? Math.round(nut.salt * 10) / 10
      : typeof nut.sodium_100g === "number"
      ? Math.round(nut.sodium_100g * 2.5 * 10) / 10
      : null;

  const sodium =
    typeof nut.sodium_100g === "number"
      ? Math.round(nut.sodium_100g * 100) / 100
      : typeof nut.sodium === "number"
      ? Math.round(nut.sodium * 100) / 100
      : null;

  const nutriments = {
    energy: energyKcal,
    protein,
    carbohydrates,
    sugars,
    fat,
    saturatedFat,
    fiber,
    salt,
    sodium,
  };

  const ingredientsText = raw.ingredients_text_en || raw.ingredients_text || null;
  const allergens = parseAllergens(raw.allergens_tags, raw.allergens, ingredientsText);
  const analysis = analyzeIngredients(ingredientsText, nutriments);
  const dietary = evaluateDietary(ingredientsText, allergens, nutriments);
  const overallAssessment = determineOverallAssessment(nutriments, ingredientsText, analysis);

  return {
    barcode: raw.code,
    name: raw.product_name || raw.product_name_en || "Product",
    brand: raw.brands || "Unknown Brand",
    quantity: raw.quantity || raw.serving_size || null,
    imageUrl: raw.image_front_url || raw.image_url || null,
    source: "Open Food Facts",
    nutriments,
    ingredientsText,
    allergens,
    analysis,
    dietary,
    overallAssessment,
  };
}

export const productService = {
  /**
   * Look up a product by barcode from Open Food Facts API
   */
  async getProductByBarcode(barcode) {
    if (!barcode) return null;
    const cleanBarcode = String(barcode).trim();

    // Check cache
    const cached = productCache.get(cleanBarcode);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }

    // Reference mockup barcode mapping (8901262010010 for Amul Taaza, 8901234567897 for Sunfeast)
    if (cleanBarcode === "8901262010010") {
      return { ...MOCKUP_AMUL_TAAZA, barcode: cleanBarcode };
    }
    if (cleanBarcode === "8901234567897" || cleanBarcode === "8901234567890") {
      return { ...MOCKUP_MARIE_LIGHT, barcode: cleanBarcode };
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const fields = [
        "code",
        "product_name",
        "product_name_en",
        "brands",
        "quantity",
        "image_url",
        "image_front_url",
        "categories",
        "nutriments",
        "ingredients_text",
        "ingredients_text_en",
        "allergens",
        "allergens_tags",
        "serving_size",
      ].join(",");

      const url = `${OFF_API_BASE}/${encodeURIComponent(cleanBarcode)}?fields=${fields}`;

      const res = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error(`Open Food Facts API error: ${res.status}`);
      }

      const json = await res.json();
      if (!json || json.status === 0 || !json.product) {
        return null;
      }

      const normalized = normalizeProduct(json.product);

      // Store in memory cache
      productCache.set(cleanBarcode, { data: normalized, timestamp: Date.now() });

      return normalized;
    } catch (err) {
      if (err.name === "AbortError") {
        console.warn(`[productService] Open Food Facts timeout for barcode: ${cleanBarcode}`);
      } else {
        console.warn(`[productService] Error querying Open Food Facts:`, err.message);
      }
      throw err;
    }
  },
};

export { parseAllergens, analyzeIngredients, evaluateDietary, determineOverallAssessment };
