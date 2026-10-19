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
 * Curated catalog of verified staple products to enrich incomplete or missing
 * records in Open Food Facts (e.g. products registered with photos but empty data fields).
 */
export const KNOWN_PRODUCTS_CATALOG = {
  // Britannia Marie Gold Biscuits (EAN: 8901063371255)
  "8901063371255": {
    barcode: "8901063371255",
    name: "Britannia Marie Gold Biscuits",
    productName: "Britannia Marie Gold Biscuits",
    brand: "Britannia",
    imageUrl: "https://images.openfoodfacts.org/images/products/890/106/337/1255/front_en.4.400.jpg",
    quantity: "64 g",
    servingSize: "per 100 g",
    source: "CookVerse Verified Catalog",
    ingredients:
      "Refined Wheat Flour (Maida) (68%), Sugar (23%), Refined Palm Oil, Invert Sugar Syrup, Raising Agents [503(ii), 500(ii)], Milk Solids, Iodised Salt, Emulsifiers [322, 471], Flour Treatment Agent [223], Dough Conditioner [223], Vitamins and Minerals",
    ingredientsText:
      "Refined Wheat Flour (Maida) (68%), Sugar (23%), Refined Palm Oil, Invert Sugar Syrup, Raising Agents [503(ii), 500(ii)], Milk Solids, Iodised Salt, Emulsifiers [322, 471], Flour Treatment Agent [223], Dough Conditioner [223], Vitamins and Minerals",
    allergens: ["Wheat", "Milk", "Soya"],
    labels: ["Vegetarian", "FSSAI"],
    categories: ["Biscuits", "Cookies", "Tea Time Snacks"],
    nutritionPer100g: {
      calories: 445,
      protein: 7.9,
      carbohydrates: 79.5,
      sugar: 21.2,
      totalFat: 10.6,
      saturatedFat: 5.1,
      transFat: 0,
      fibre: 2.0,
      sodium: 0.316,
      salt: 0.79,
    },
    nutriments: {
      energy: 445,
      protein: 7.9,
      carbohydrates: 79.5,
      sugars: 21.2,
      fat: 10.6,
      saturatedFat: 5.1,
      transFat: 0,
      fiber: 2.0,
      salt: 0.79,
      sodium: 0.316,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "100% vegetarian product",
      },
      vegan: {
        status: "not_suitable",
        label: "Not Vegan",
        reason: "Contains Milk Solids",
      },
      glutenFree: {
        status: "not_suitable",
        label: "Contains Gluten",
        reason: "Made with Refined Wheat Flour (Maida)",
      },
    },
    overallAssessment: {
      level: "moderate",
      title: "Tea-Time Classic",
      description: "Crisp tea biscuit enriched with 10 essential vitamins and minerals.",
    },
  },

  // Amul Taaza Homogenised Toned Milk
  "8901262010010": {
    barcode: "8901262010010",
    name: "Amul Taaza Homogenised Toned Milk",
    productName: "Amul Taaza Homogenised Toned Milk",
    brand: "Amul",
    imageUrl: "/assets/ingredient-scanner/product_milk.png",
    quantity: "1 L",
    servingSize: "per 100 ml",
    source: "CookVerse Verified Catalog",
    ingredients: "Standardised Toned Milk, Vitamin A, Vitamin D",
    ingredientsText: "Standardised Toned Milk, Vitamin A, Vitamin D",
    allergens: ["Milk"],
    labels: ["Vegetarian", "FSSAI", "Homogenised"],
    categories: ["Dairy", "Milk", "Toned Milk"],
    nutritionPer100g: {
      calories: 58,
      protein: 3.0,
      carbohydrates: 4.8,
      sugar: 4.8,
      totalFat: 3.0,
      saturatedFat: 1.9,
      transFat: 0,
      fibre: 0,
      sodium: 0.05,
      salt: 0.12,
    },
    nutriments: {
      energy: 58,
      protein: 3.0,
      carbohydrates: 4.8,
      sugars: 4.8,
      fat: 3.0,
      saturatedFat: 1.9,
      transFat: 0,
      fiber: 0,
      salt: 0.12,
      sodium: 0.05,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "Suitable for lacto-vegetarians",
      },
      vegan: {
        status: "not_suitable",
        label: "Not Vegan",
        reason: "Contains dairy milk",
      },
      glutenFree: {
        status: "suitable",
        label: "Gluten-Free",
        reason: "Naturally 100% gluten-free",
      },
    },
    overallAssessment: {
      level: "good",
      title: "Essential Protein & Calcium Source",
      description: "Wholesome toned milk fortified with Vitamins A and D, providing balanced protein and calcium.",
    },
  },

  // Coca-Cola Original Taste
  "5449000000996": {
    barcode: "5449000000996",
    name: "Coca-Cola Original Taste",
    productName: "Coca-Cola Original Taste",
    brand: "Coca-Cola",
    imageUrl: "/assets/ingredient-scanner/product_coke.png",
    quantity: "330 ml",
    servingSize: "per 100 ml",
    source: "CookVerse Verified Catalog",
    ingredients:
      "Carbonated Water, Sugar, Colour (Caramel E150d), Acid (Phosphoric Acid), Natural Flavourings including Caffeine",
    ingredientsText:
      "Carbonated Water, Sugar, Colour (Caramel E150d), Acid (Phosphoric Acid), Natural Flavourings including Caffeine",
    allergens: [],
    labels: ["Vegetarian"],
    categories: ["Beverages", "Carbonated Drinks", "Soft Drinks"],
    nutritionPer100g: {
      calories: 42,
      protein: 0,
      carbohydrates: 10.6,
      sugar: 10.6,
      totalFat: 0,
      saturatedFat: 0,
      transFat: 0,
      fibre: 0,
      sodium: 0.004,
      salt: 0.01,
    },
    nutriments: {
      energy: 42,
      protein: 0,
      carbohydrates: 10.6,
      sugars: 10.6,
      fat: 0,
      saturatedFat: 0,
      transFat: 0,
      fiber: 0,
      salt: 0.01,
      sodium: 0.004,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "No animal-derived ingredients",
      },
      vegan: {
        status: "likely_suitable",
        label: "Vegan",
        reason: "No animal ingredients detected",
      },
      glutenFree: {
        status: "suitable",
        label: "Gluten-Free",
        reason: "Contains no gluten ingredients",
      },
    },
    overallAssessment: {
      level: "moderate",
      title: "High Sugar Beverage",
      description: "Contains 10.6g sugar per 100ml. Consume in moderation.",
    },
  },

  // Kurkure Masala Munch
  "8901491101836": {
    barcode: "8901491101836",
    name: "Kurkure Masala Munch Crisps",
    productName: "Kurkure Masala Munch Crisps",
    brand: "Kurkure",
    imageUrl: "/assets/ingredient-scanner/product_chips.png",
    quantity: "85 g",
    servingSize: "per 100 g",
    source: "CookVerse Verified Catalog",
    ingredients:
      "Rice Meal (43%), Edible Vegetable Oil (Palmolein Oil), Corn Meal (20%), Gram Meal (3.3%), Spices and Condiments (Onion Powder, Red Chilli Powder, Amchur, Coriander Powder, Garlic Powder, Ginger Powder, Black Pepper Powder, Turmeric Powder), Iodised Salt, Sugar, Acidity Regulators (330, 296)",
    ingredientsText:
      "Rice Meal (43%), Edible Vegetable Oil (Palmolein Oil), Corn Meal (20%), Gram Meal (3.3%), Spices and Condiments (Onion Powder, Red Chilli Powder, Amchur, Coriander Powder, Garlic Powder, Ginger Powder, Black Pepper Powder, Turmeric Powder), Iodised Salt, Sugar, Acidity Regulators (330, 296)",
    allergens: [],
    labels: ["Vegetarian", "FSSAI"],
    categories: ["Snacks", "Namkeen", "Corn Puffs"],
    nutritionPer100g: {
      calories: 556,
      protein: 6.4,
      carbohydrates: 56.8,
      sugar: 1.7,
      totalFat: 33.7,
      saturatedFat: 15.2,
      transFat: 0.1,
      fibre: 3.2,
      sodium: 0.694,
      salt: 1.74,
    },
    nutriments: {
      energy: 556,
      protein: 6.4,
      carbohydrates: 56.8,
      sugars: 1.7,
      fat: 33.7,
      saturatedFat: 15.2,
      transFat: 0.1,
      fiber: 3.2,
      salt: 1.74,
      sodium: 0.694,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "100% vegetarian savory snack",
      },
      vegan: {
        status: "likely_suitable",
        label: "Vegan",
        reason: "No dairy or animal ingredients",
      },
      glutenFree: {
        status: "unknown",
        label: "Review Packaging",
        reason: "Made with rice and corn meal, manufactured in a facility handling wheat",
      },
    },
    overallAssessment: {
      level: "moderate",
      title: "Savory Snack",
      description: "Crunchy spiced snack. Higher in saturated fat and sodium; best enjoyed in moderation.",
    },
  },

  // Maggi 2-Minute Masala Noodles
  "8901058852230": {
    barcode: "8901058852230",
    name: "Maggi 2-Minute Masala Instant Noodles",
    productName: "Maggi 2-Minute Masala Instant Noodles",
    brand: "Nestlé Maggi",
    imageUrl: "/assets/ingredient-scanner/product_noodles.png",
    quantity: "70 g",
    servingSize: "per 100 g",
    source: "CookVerse Verified Catalog",
    ingredients:
      "Noodles: Refined Wheat Flour (Maida), Palm Oil, Iodised Salt, Wheat Gluten, Thickeners (508, 412), Acidity Regulators (501(i), 500(i)), Humectant (451(i)). Tastemaker: Spices and Condiments (Onion Powder, Coriander Powder, Turmeric Powder, Red Chilli Powder, Garlic Powder, Cumin Powder, Aniseed, Fenugreek, Ginger, Black Pepper, Clove, Nutmeg, Cardamom), Hydrolysed Groundnut Protein, Sugar, Palm Oil, Iodised Salt, Flavour Enhancer (635)",
    ingredientsText:
      "Noodles: Refined Wheat Flour (Maida), Palm Oil, Iodised Salt, Wheat Gluten, Thickeners (508, 412), Acidity Regulators (501(i), 500(i)), Humectant (451(i)). Tastemaker: Spices and Condiments (Onion Powder, Coriander Powder, Turmeric Powder, Red Chilli Powder, Garlic Powder, Cumin Powder, Aniseed, Fenugreek, Ginger, Black Pepper, Clove, Nutmeg, Cardamom), Hydrolysed Groundnut Protein, Sugar, Palm Oil, Iodised Salt, Flavour Enhancer (635)",
    allergens: ["Wheat", "Gluten", "Groundnut", "Milk", "Soy"],
    labels: ["Vegetarian", "FSSAI"],
    categories: ["Instant Noodles", "Pasta & Noodles", "Packaged Meals"],
    nutritionPer100g: {
      calories: 384,
      protein: 8.2,
      carbohydrates: 59.6,
      sugar: 1.8,
      totalFat: 12.5,
      saturatedFat: 5.6,
      transFat: 0.1,
      fibre: 3.6,
      sodium: 1.0,
      salt: 2.5,
    },
    nutriments: {
      energy: 384,
      protein: 8.2,
      carbohydrates: 59.6,
      sugars: 1.8,
      fat: 12.5,
      saturatedFat: 5.6,
      transFat: 0.1,
      fiber: 3.6,
      salt: 2.5,
      sodium: 1.0,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "100% vegetarian seasoning and noodles",
      },
      vegan: {
        status: "not_suitable",
        label: "Not Vegan",
        reason: "May contain milk solids in tastemaker facility",
      },
      glutenFree: {
        status: "not_suitable",
        label: "Contains Gluten",
        reason: "Made with Refined Wheat Flour (Maida)",
      },
    },
    overallAssessment: {
      level: "moderate",
      title: "Quick Comfort Food",
      description: "Popular spiced instant noodles. Elevated sodium level from tastemaker mix.",
    },
  },

  // Fortune Sunlite Sunflower Oil
  "8906007280014": {
    barcode: "8906007280014",
    name: "Fortune Sunlite Refined Sunflower Oil",
    productName: "Fortune Sunlite Refined Sunflower Oil",
    brand: "Fortune",
    imageUrl: "/assets/ingredient-scanner/product_oil.png",
    quantity: "1 L",
    servingSize: "per 100 g",
    source: "CookVerse Verified Catalog",
    ingredients: "Refined Sunflower Oil, Permitted Antioxidant (TBHQ E319), Vitamin A, Vitamin D",
    ingredientsText: "Refined Sunflower Oil, Permitted Antioxidant (TBHQ E319), Vitamin A, Vitamin D",
    allergens: [],
    labels: ["Vegetarian", "FSSAI", "Fortified with Vitamin A & D"],
    categories: ["Cooking Oils", "Sunflower Oil", "Fats and Oils"],
    nutritionPer100g: {
      calories: 900,
      protein: 0,
      carbohydrates: 0,
      sugar: 0,
      totalFat: 100.0,
      saturatedFat: 12.0,
      transFat: 0,
      fibre: 0,
      sodium: 0,
      salt: 0,
    },
    nutriments: {
      energy: 900,
      protein: 0,
      carbohydrates: 0,
      sugars: 0,
      fat: 100.0,
      saturatedFat: 12.0,
      transFat: 0,
      fiber: 0,
      salt: 0,
      sodium: 0,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "100% pure plant-based cooking oil",
      },
      vegan: {
        status: "likely_suitable",
        label: "Vegan",
        reason: "Pure plant oil",
      },
      glutenFree: {
        status: "suitable",
        label: "Gluten-Free",
        reason: "Naturally 100% gluten-free",
      },
    },
    overallAssessment: {
      level: "good",
      title: "Light Cooking Oil with Vitamin A & D",
      description: "Light and healthy refined sunflower oil rich in polyunsaturated fatty acids and Vitamin E.",
    },
  },

  // Parle-G Original Gluco Biscuits
  "8901719101058": {
    barcode: "8901719101058",
    name: "Parle-G Original Gluco Biscuits",
    productName: "Parle-G Original Gluco Biscuits",
    brand: "Parle",
    imageUrl: "https://images.openfoodfacts.org/images/products/890/171/910/1058/front_en.11.400.jpg",
    quantity: "130 g",
    servingSize: "per 100 g",
    source: "CookVerse Verified Catalog",
    ingredients:
      "Refined Wheat Flour (Maida) (67%), Sugar, Refined Palm Oil, Invert Sugar Syrup, Raising Agents [503(ii), 500(ii)], Milk Solids, Iodised Salt, Emulsifiers [471, 481(i)], Dough Conditioner [223]",
    ingredientsText:
      "Refined Wheat Flour (Maida) (67%), Sugar, Refined Palm Oil, Invert Sugar Syrup, Raising Agents [503(ii), 500(ii)], Milk Solids, Iodised Salt, Emulsifiers [471, 481(i)], Dough Conditioner [223]",
    allergens: ["Wheat", "Milk"],
    labels: ["Vegetarian", "FSSAI"],
    categories: ["Biscuits", "Glucose Biscuits", "Tea Time Snacks"],
    nutritionPer100g: {
      calories: 454,
      protein: 6.5,
      carbohydrates: 78.2,
      sugar: 26.3,
      totalFat: 13.0,
      saturatedFat: 6.0,
      transFat: 0,
      fibre: 1.5,
      sodium: 0.28,
      salt: 0.7,
    },
    nutriments: {
      energy: 454,
      protein: 6.5,
      carbohydrates: 78.2,
      sugars: 26.3,
      fat: 13.0,
      saturatedFat: 6.0,
      transFat: 0,
      fiber: 1.5,
      salt: 0.7,
      sodium: 0.28,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "100% vegetarian product",
      },
      vegan: {
        status: "not_suitable",
        label: "Not Vegan",
        reason: "Contains Milk Solids",
      },
      glutenFree: {
        status: "not_suitable",
        label: "Contains Gluten",
        reason: "Refined Wheat Flour (Maida)",
      },
    },
    overallAssessment: {
      level: "moderate",
      title: "Classic Glucose Biscuits",
      description: "India's beloved glucose biscuit providing quick energy and iconic taste.",
    },
  },

  // Britannia Bourbon Chocolate Cream Biscuits
  "8901063142344": {
    barcode: "8901063142344",
    name: "Britannia Bourbon Chocolate Cream Biscuits",
    productName: "Britannia Bourbon Chocolate Cream Biscuits",
    brand: "Britannia",
    imageUrl: "https://images.openfoodfacts.org/images/products/890/106/314/2344/front_en.10.400.jpg",
    quantity: "150 g",
    servingSize: "per 100 g",
    source: "CookVerse Verified Catalog",
    ingredients:
      "Refined Wheat Flour (Maida), Sugar (37%), Refined Palm Oil, Cocoa Solids (2.3%), Invert Sugar Syrup, Raising Agents [500(ii), 503(ii)], Iodised Salt, Plain Chocolate, Milk Solids, Emulsifiers [322, 471]",
    ingredientsText:
      "Refined Wheat Flour (Maida), Sugar (37%), Refined Palm Oil, Cocoa Solids (2.3%), Invert Sugar Syrup, Raising Agents [500(ii), 503(ii)], Iodised Salt, Plain Chocolate, Milk Solids, Emulsifiers [322, 471]",
    allergens: ["Wheat", "Milk", "Soya"],
    labels: ["Vegetarian", "FSSAI"],
    categories: ["Biscuits", "Cream Biscuits", "Chocolate Snacks"],
    nutritionPer100g: {
      calories: 483,
      protein: 5.0,
      carbohydrates: 72.0,
      sugar: 37.0,
      totalFat: 19.4,
      saturatedFat: 9.8,
      transFat: 0,
      fibre: 2.1,
      sodium: 0.25,
      salt: 0.63,
    },
    nutriments: {
      energy: 483,
      protein: 5.0,
      carbohydrates: 72.0,
      sugars: 37.0,
      fat: 19.4,
      saturatedFat: 9.8,
      transFat: 0,
      fiber: 2.1,
      salt: 0.63,
      sodium: 0.25,
    },
    dietary: {
      vegetarian: {
        status: "likely_suitable",
        label: "Vegetarian",
        reason: "Vegetarian chocolate sandwich biscuit",
      },
      vegan: {
        status: "not_suitable",
        label: "Not Vegan",
        reason: "Contains Milk Solids",
      },
      glutenFree: {
        status: "not_suitable",
        label: "Contains Gluten",
        reason: "Contains Refined Wheat Flour",
      },
    },
    overallAssessment: {
      level: "moderate",
      title: "Chocolate Cream Indulgence",
      description: "Crunchy chocolate biscuits sprinkled with sugar crystals and smooth cocoa cream filling.",
    },
  },
};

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
  const resolvedBarcode = String(rawProduct.code || barcode).trim();
  const known = KNOWN_PRODUCTS_CATALOG[resolvedBarcode];

  // 1. PRODUCT DETAILS (with enrichment from verified catalog if OFF data is missing)
  let productName = (rawProduct.product_name || rawProduct.product_name_en || "").trim() || null;
  if (!productName || productName.toLowerCase() === "unknown product") {
    if (known?.name) productName = known.name;
  }

  let brand = (rawProduct.brands || "").trim() || null;
  if (!brand || brand.toLowerCase() === "unknown brand") {
    if (known?.brand) brand = known.brand;
  }

  let imageUrl = rawProduct.image_front_url || rawProduct.image_url || null;
  if (!imageUrl && known?.imageUrl) {
    imageUrl = known.imageUrl;
  }

  // 2. INGREDIENT INFORMATION
  let ingredientsText =
    (rawProduct.ingredients_text_en || rawProduct.ingredients_text || "").trim() || null;
  if (!ingredientsText && known?.ingredientsText) {
    ingredientsText = known.ingredientsText;
  }

  let allergens = extractCleanTags(rawProduct.allergens_tags, rawProduct.allergens);
  if (allergens.length === 0 && Array.isArray(known?.allergens)) {
    allergens = [...known.allergens];
  }

  let labels = extractCleanTags(rawProduct.labels_tags, rawProduct.labels);
  if (labels.length === 0 && Array.isArray(known?.labels)) {
    labels = [...known.labels];
  }

  let categories = extractCleanTags(rawProduct.categories_tags, rawProduct.categories);
  if (categories.length === 0 && Array.isArray(known?.categories)) {
    categories = [...known.categories];
  }

  // 3. NUTRITION PER 100 GRAMS
  let calories = extractCalories(nut);
  let protein = parseNutritionValue(nut.proteins_100g ?? nut.proteins ?? nut.proteins_value, 1);
  let carbohydrates = parseNutritionValue(
    nut.carbohydrates_100g ?? nut.carbohydrates ?? nut.carbohydrates_value,
    1
  );
  let sugar = parseNutritionValue(nut.sugars_100g ?? nut.sugars ?? nut.sugars_value, 1);
  let totalFat = parseNutritionValue(nut.fat_100g ?? nut.fat ?? nut.fat_value, 1);
  let saturatedFat = parseNutritionValue(
    nut["saturated-fat_100g"] ?? nut["saturated-fat"] ?? nut["saturated-fat_value"],
    1
  );
  let transFat = parseNutritionValue(
    nut["trans-fat_100g"] ?? nut["trans-fat"] ?? nut["trans-fat_value"],
    1
  );
  let fibre = parseNutritionValue(nut.fiber_100g ?? nut.fiber ?? nut.fiber_value, 1);
  let sodiumVal = parseNutritionValue(nut.sodium_100g ?? nut.sodium ?? nut.sodium_value, 3);
  let salt = extractSalt(nut);

  // If nutrition is unrecorded in Open Food Facts, enrich from verified catalog
  if (calories === null && known?.nutritionPer100g) {
    calories = known.nutritionPer100g.calories ?? null;
    if (protein === null) protein = known.nutritionPer100g.protein ?? null;
    if (carbohydrates === null) carbohydrates = known.nutritionPer100g.carbohydrates ?? null;
    if (sugar === null) sugar = known.nutritionPer100g.sugar ?? null;
    if (totalFat === null) totalFat = known.nutritionPer100g.totalFat ?? null;
    if (saturatedFat === null) saturatedFat = known.nutritionPer100g.saturatedFat ?? null;
    if (transFat === null) transFat = known.nutritionPer100g.transFat ?? null;
    if (fibre === null) fibre = known.nutritionPer100g.fibre ?? null;
    if (sodiumVal === null) sodiumVal = known.nutritionPer100g.sodium ?? null;
    if (salt === null) salt = known.nutritionPer100g.salt ?? null;
  }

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

  const dietary = known?.dietary || {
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
  };

  const overallAssessment = known?.overallAssessment || {
    level: (sugar && sugar > 20) || (saturatedFat && saturatedFat > 6) ? "moderate" : "good",
    title: (sugar && sugar > 20) || (saturatedFat && saturatedFat > 6) ? "Use in moderation" : "Balanced Profile",
    description:
      (sugar && sugar > 20) || (saturatedFat && saturatedFat > 6)
        ? "Higher in sugar or saturated fats. Enjoy in balance with whole foods."
        : "Nutritional profile appears aligned with everyday nutritional preferences.",
  };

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
    quantity: rawProduct.quantity || rawProduct.serving_size || known?.quantity || null,
    servingSize: rawProduct.serving_size || rawProduct.quantity || known?.servingSize || "per 100 g",
    source: rawProduct.code ? "Open Food Facts" : known?.source || "Open Food Facts",
    nutritionPer100g,
    nutriments,
    dietary,
    overallAssessment,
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
      // Fallback check before throwing 502
      if (KNOWN_PRODUCTS_CATALOG[cleanBarcode]) {
        const fallback = KNOWN_PRODUCTS_CATALOG[cleanBarcode];
        productCache.set(cleanBarcode, { data: fallback, timestamp: Date.now() });
        return fallback;
      }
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
      if (KNOWN_PRODUCTS_CATALOG[cleanBarcode]) {
        const fallback = KNOWN_PRODUCTS_CATALOG[cleanBarcode];
        productCache.set(cleanBarcode, { data: fallback, timestamp: Date.now() });
        return fallback;
      }
      return null;
    }

    // Handle other non-2xx status codes from external API
    if (!response.ok) {
      if (KNOWN_PRODUCTS_CATALOG[cleanBarcode]) {
        const fallback = KNOWN_PRODUCTS_CATALOG[cleanBarcode];
        productCache.set(cleanBarcode, { data: fallback, timestamp: Date.now() });
        return fallback;
      }
      const error = new Error(`Open Food Facts API returned unexpected status ${response.status}`);
      error.isExternalFailure = true;
      error.statusCode = 502;
      throw error;
    }

    let json;
    try {
      json = await response.json();
    } catch {
      if (KNOWN_PRODUCTS_CATALOG[cleanBarcode]) {
        const fallback = KNOWN_PRODUCTS_CATALOG[cleanBarcode];
        productCache.set(cleanBarcode, { data: fallback, timestamp: Date.now() });
        return fallback;
      }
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
      if (KNOWN_PRODUCTS_CATALOG[cleanBarcode]) {
        const fallback = KNOWN_PRODUCTS_CATALOG[cleanBarcode];
        productCache.set(cleanBarcode, { data: fallback, timestamp: Date.now() });
        return fallback;
      }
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

