/**
 * Nutrition Intelligence Service for CookVerse
 *
 * Centralized, authoritative nutrition screening engine.
 * Implements deterministic nutrient classification, adult BMI calculation,
 * and personalized product evaluation based on established public-health guidance
 * (WHO, EFSA, UK/US Dietary Guidelines).
 *
 * NOTE: Screening thresholds are personal product-comparison benchmarks,
 * NOT medical or dietitian-prescribed dietary limits.
 */

/**
 * Standard reference standards based strictly on authoritative public-health recommendations.
 */
export const AUTHORITATIVE_STANDARDS = {
  sugar: {
    key: "sugar",
    name: "Total Sugar",
    unit: "g",
    scope: "per_serving",
    defaultValue: 12.5,
    basis: "WHO Guidance on Free Sugars (<10% total energy intake; ~50g/day for illustrative 2,000 kcal diet; <5% or ~25g/day for additional benefits). Packaged food labels report total sugars unless added sugars are declared.",
    explanation: "Evaluates sugar content per serving. Screening threshold flag triggers when a single serving contains >12.5g sugar (or >22.5g/100g).",
    classificationRules: {
      low: 5.0, // <= 5g per serving is Low
      moderate: 12.5, // 5.01 - 12.5g per serving is Moderate
      high: 12.5, // > 12.5g per serving is High
    },
    per100gStandards: {
      low: 5.0,
      high: 22.5,
    },
  },
  addedSugar: {
    key: "addedSugar",
    name: "Added Sugar",
    unit: "g",
    scope: "per_serving",
    defaultValue: 10.0,
    basis: "WHO / US Dietary Guidelines (<10% of total daily energy, approx. 50g/day on a 2,000 kcal intake). Applied when manufacturers explicitly report added sugars on packaging.",
    explanation: "Evaluates added sugars specifically when available on the nutritional panel.",
    classificationRules: {
      low: 2.5,
      moderate: 10.0,
      high: 10.0,
    },
    per100gStandards: {
      low: 2.5,
      high: 15.0,
    },
  },
  saturatedFat: {
    key: "saturatedFat",
    name: "Saturated Fat",
    unit: "g",
    scope: "per_serving",
    defaultValue: 4.0,
    basis: "WHO / American Heart Association / EFSA guidance (<10% of daily energy intake, approximately 20g/day for 2,000 kcal diet).",
    explanation: "Screening threshold per serving. Per 100g benchmarks: Low <= 1.5g, High > 5.0g.",
    classificationRules: {
      low: 1.5,
      moderate: 4.0,
      high: 4.0,
    },
    per100gStandards: {
      low: 1.5,
      high: 5.0,
    },
  },
  sodium: {
    key: "sodium",
    name: "Sodium",
    unit: "mg",
    scope: "per_serving",
    defaultValue: 400,
    basis: "WHO Sodium Intake Guidelines (<2,000 mg sodium per day for adults, equivalent to ~5g salt / sodium chloride).",
    explanation: "Evaluates sodium per serving. Per 100g benchmarks: Low <= 120mg (0.3g salt), High > 600mg (1.5g salt).",
    classificationRules: {
      low: 140,
      moderate: 400,
      high: 400,
    },
    per100gStandards: {
      low: 120,
      high: 600,
    },
  },
  calories: {
    key: "calories",
    name: "Energy (Calories)",
    unit: "kcal",
    scope: "per_serving",
    defaultValue: 350,
    basis: "Illustrative daily energy intake benchmark of 2,000 kcal/day. Individual energy requirements vary with age, sex, weight, and activity level.",
    explanation: "Screening threshold for a single packaged food serving. Low < 150 kcal, Moderate 150 - 350 kcal, High > 350 kcal.",
    classificationRules: {
      low: 150,
      moderate: 350,
      high: 350,
    },
    per100gStandards: {
      low: 100,
      high: 400,
    },
  },
  protein: {
    key: "protein",
    name: "Protein",
    unit: "g",
    scope: "per_serving",
    defaultValue: 10.0,
    basis: "Dietary Reference Intake RDA ~0.8g/kg body weight/day (~50-60g/day for adults), higher for active individuals and muscle recovery.",
    explanation: "Evaluates protein contribution per serving. High >= 15g, Moderate 5 - 15g, Low < 5g.",
    classificationRules: {
      low: 5.0,
      moderate: 10.0,
      high: 10.0, // >= 10g indicates solid contribution
    },
    per100gStandards: {
      low: 3.0,
      high: 10.0,
    },
  },
  fiber: {
    key: "fiber",
    name: "Dietary Fiber",
    unit: "g",
    scope: "per_serving",
    defaultValue: 3.0,
    basis: "WHO / EFSA / FAO recommendations of at least 25g to 30g dietary fiber per day for adults to support digestive and metabolic health.",
    explanation: "Evaluates dietary fiber. Per 100g benchmarks: Low < 3g, Source/Moderate 3 - 5.9g, High >= 6g.",
    classificationRules: {
      low: 1.5,
      moderate: 3.0,
      high: 3.0, // >= 3g is a source of fiber
    },
    per100gStandards: {
      low: 3.0,
      high: 6.0,
    },
  },
};

/**
 * Returns clean default user thresholds object
 */
export function getDefaultThresholds() {
  const defaults = {};
  for (const [key, std] of Object.entries(AUTHORITATIVE_STANDARDS)) {
    defaults[key] = {
      nutrient: key,
      name: std.name,
      unit: std.unit,
      scope: std.scope,
      value: std.defaultValue,
      defaultValue: std.defaultValue,
      isCustomized: false,
      basis: std.basis,
      explanation: std.explanation,
    };
  }
  return defaults;
}

/**
 * Calculates Adult Body Mass Index (BMI) and provides screening category.
 *
 * Formula: BMI = weight (kg) / [height (m)]^2
 *
 * Clinical note: Adult BMI categories are not applicable to minors (under 18).
 * BMI is a population screening indicator and does not differentiate muscle from fat mass.
 */
export function calculateAdultBmi({ heightCm, weightKg, age, sex }) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return {
      bmi: null,
      category: null,
      isAvailable: false,
      message: "Height and weight are required to calculate BMI.",
      limitations: "BMI is a screening tool, not a medical diagnosis.",
    };
  }

  // Validate realistic ranges
  if (heightCm < 50 || heightCm > 260 || weightKg < 20 || weightKg > 400) {
    return {
      bmi: null,
      category: null,
      isAvailable: false,
      message: "Provided height or weight is outside physiological screening boundaries.",
      limitations: "BMI calculation requires valid metric measurements.",
    };
  }

  const heightMeters = heightCm / 100;
  const rawBmi = weightKg / (heightMeters * heightMeters);
  const bmi = Math.round(rawBmi * 10) / 10;

  // Pediatric check: minors (<18) should not receive adult BMI classifications
  if (typeof age === "number" && age > 0 && age < 18) {
    return {
      bmi,
      category: "Pediatric (Age under 18)",
      isAvailable: true,
      isAdultCategory: false,
      message: "Adult BMI categories do not apply to individuals under 18 years of age.",
      limitations: "Pediatric percentiles (CDC/WHO growth charts) evaluated by a healthcare professional are required for children and adolescents.",
    };
  }

  // Standard Adult BMI Categories (WHO / CDC)
  let category = "Normal weight";
  let color = "emerald";
  let explanation = "Within the standard adult BMI reference range (18.5 – 24.9).";

  if (bmi < 18.5) {
    category = "Underweight";
    color = "amber";
    explanation = "Below the standard adult BMI reference range (<18.5).";
  } else if (bmi >= 25.0 && bmi < 30.0) {
    category = "Overweight";
    color = "amber";
    explanation = "Above the standard adult BMI reference range (25.0 – 29.9).";
  } else if (bmi >= 30.0) {
    category = "Obesity";
    color = "rose";
    explanation = "In the adult obesity BMI range (>=30.0).";
  }

  return {
    bmi,
    category,
    color,
    isAvailable: true,
    isAdultCategory: true,
    message: explanation,
    limitations:
      "BMI is a screening metric based on height and weight. It does not measure body composition, muscle mass, bone density, or fat distribution, and should not be used as a standalone health diagnosis or rigid diet prescription.",
  };
}

/**
 * Deterministically classifies a nutrient value relative to configured thresholds
 *
 * Returns: { status: "Low" | "Moderate" | "High" | "Unknown", value, unit, threshold, explanation }
 */
export function classifyNutrient({
  key,
  amountPerServing,
  amountPer100g,
  thresholdObj,
  servingSizeGrams = null,
}) {
  const std = AUTHORITATIVE_STANDARDS[key] || {};
  const currentThreshold = thresholdObj?.value ?? std.defaultValue;
  const unit = thresholdObj?.unit || std.unit || "g";

  // If value is missing / unavailable
  const val = amountPerServing !== null && amountPerServing !== undefined
    ? amountPerServing
    : amountPer100g !== null && amountPer100g !== undefined && servingSizeGrams
    ? Math.round(((amountPer100g * servingSizeGrams) / 100) * 10) / 10
    : amountPer100g;

  if (val === null || val === undefined || isNaN(val)) {
    return {
      status: "Unknown",
      level: "unknown",
      value: null,
      unit,
      threshold: currentThreshold,
      explanation: "Nutrient information is missing or not declared on the product packaging.",
    };
  }

  // Encouraged nutrients (Protein, Fiber)
  const isPositiveNutrient = key === "protein" || key === "fiber";

  if (isPositiveNutrient) {
    if (val >= currentThreshold) {
      return {
        status: "High",
        level: "positive_high",
        value: val,
        unit,
        threshold: currentThreshold,
        explanation: `Provides a rich source of ${std.name || key} (${val}${unit} per serving), meeting your configured target of ${currentThreshold}${unit}.`,
      };
    } else if (val >= currentThreshold * 0.5) {
      return {
        status: "Moderate",
        level: "moderate",
        value: val,
        unit,
        threshold: currentThreshold,
        explanation: `Provides a moderate amount of ${std.name || key} (${val}${unit} per serving).`,
      };
    } else {
      return {
        status: "Low",
        level: "neutral_low",
        value: val,
        unit,
        threshold: currentThreshold,
        explanation: `Low in ${std.name || key} (${val}${unit} per serving) relative to your threshold of ${currentThreshold}${unit}.`,
      };
    }
  }

  // Monitored / Limited nutrients (Sugar, Saturated Fat, Sodium, Calories, Added Sugar)
  if (val > currentThreshold) {
    return {
      status: "High",
      level: "high",
      value: val,
      unit,
      threshold: currentThreshold,
      explanation: `High ${std.name || key} (${val}${unit} per serving) relative to your configured screening threshold of ${currentThreshold}${unit}.`,
    };
  } else if (val > currentThreshold * 0.5) {
    return {
      status: "Moderate",
      level: "moderate",
      value: val,
      unit,
      threshold: currentThreshold,
      explanation: `Moderate ${std.name || key} (${val}${unit} per serving), within your threshold of ${currentThreshold}${unit}.`,
    };
  } else {
    return {
      status: "Low",
      level: "low",
      value: val,
      unit,
      threshold: currentThreshold,
      explanation: `Low ${std.name || key} (${val}${unit} per serving), well below your screening threshold of ${currentThreshold}${unit}.`,
    };
  }
}

/**
 * Extracts and calculates exact per-serving nutrient amounts from product data
 */
export function calculateNutrientAmounts(product, customServingGrams = null) {
  const nut100 = product.nutritionPer100g || {};
  const nutriments = product.nutriments || {};

  // Determine serving size in grams
  let servingGrams = customServingGrams;
  let isCustomServing = Boolean(customServingGrams);

  if (!servingGrams) {
    const rawServing = product.servingSize || "";
    const match = rawServing.match(/(\d+(?:\.\d+)?)\s*(?:g|ml|grams)/i);
    if (match) {
      servingGrams = parseFloat(match[1]);
    } else if (product.quantity) {
      const qMatch = product.quantity.match(/(\d+(?:\.\d+)?)\s*(?:g|ml|grams)/i);
      if (qMatch && parseFloat(qMatch[1]) <= 200) {
        servingGrams = parseFloat(qMatch[1]);
      }
    }
  }

  // Fallback serving size if unspecified: 100g
  if (!servingGrams || isNaN(servingGrams) || servingGrams <= 0) {
    servingGrams = 100;
  }

  const factor = servingGrams / 100;

  // Extract per-100g numbers
  const calories100 = nut100.calories ?? nutriments.energy ?? nutriments["energy-kcal_100g"] ?? null;
  const protein100 = nut100.protein ?? nutriments.protein ?? null;
  const carbs100 = nut100.carbohydrates ?? nutriments.carbohydrates ?? null;
  const sugar100 = nut100.sugar ?? nutriments.sugars ?? null;
  const fat100 = nut100.totalFat ?? nutriments.fat ?? null;
  const satFat100 = nut100.saturatedFat ?? nutriments.saturatedFat ?? null;
  const fiber100 = nut100.fibre ?? nutriments.fiber ?? null;

  // Sodium calculation: 1g salt = ~400mg sodium
  let sodium100 = null;
  if (nut100.sodium !== null && nut100.sodium !== undefined) {
    // If given in grams, convert to mg
    sodium100 = nut100.sodium < 10 ? Math.round(nut100.sodium * 1000) : Math.round(nut100.sodium);
  } else if (nutriments.sodium !== null && nutriments.sodium !== undefined) {
    sodium100 = nutriments.sodium < 10 ? Math.round(nutriments.sodium * 1000) : Math.round(nutriments.sodium);
  } else if (nut100.salt !== null && nut100.salt !== undefined) {
    sodium100 = Math.round((nut100.salt / 2.5) * 1000);
  } else if (nutriments.salt !== null && nutriments.salt !== undefined) {
    sodium100 = Math.round((nutriments.salt / 2.5) * 1000);
  }

  // Per-serving values
  const round1 = (val) => (val !== null && val !== undefined ? Math.round(val * factor * 10) / 10 : null);
  const roundInt = (val) => (val !== null && val !== undefined ? Math.round(val * factor) : null);

  return {
    servingSizeGrams: servingGrams,
    isCustomServing,
    servingSizeText: isCustomServing ? `${servingGrams} g (custom)` : `${servingGrams} g`,
    per100g: {
      calories: calories100,
      protein: protein100,
      carbohydrates: carbs100,
      sugar: sugar100,
      saturatedFat: satFat100,
      totalFat: fat100,
      fiber: fiber100,
      sodium: sodium100,
      addedSugar: null, // Only when explicitly given
    },
    perServing: {
      calories: roundInt(calories100),
      protein: round1(protein100),
      carbohydrates: round1(carbs100),
      sugar: round1(sugar100),
      saturatedFat: round1(satFat100),
      totalFat: round1(fat100),
      fiber: round1(fiber100),
      sodium: roundInt(sodium100),
      addedSugar: null,
    },
  };
}

/**
 * Analyzes ingredients against user health goals and allergens
 */
export function analyzeIngredientsForGoals({ ingredientsText, healthGoals = [], allergies = [], dietaryPreferences = [] }) {
  const text = (ingredientsText || "").toLowerCase();
  const highlights = [];
  const allergenMatches = [];
  const preferenceMatches = [];

  if (!text) {
    return {
      highlights,
      allergenMatches,
      preferenceMatches,
      hasIngredients: false,
    };
  }

  // 1. Goal-aligned ingredient analysis
  const goalsSet = new Set(healthGoals);

  // Sugar reduction checks
  const sugarIngredients = [
    { name: "Sugar / Sucrose", pattern: /\b(sugar|sucrose)\b/i, note: "Primary refined sweetener" },
    { name: "High-Fructose Corn Syrup", pattern: /high[- ]fructose corn syrup/i, note: "Refined caloric sweetener" },
    { name: "Invert Sugar Syrup", pattern: /invert (?:sugar )?syrup/i, note: "Hydrolyzed sugar syrup" },
    { name: "Glucose / Dextrose", pattern: /\b(glucose|dextrose|corn syrup)\b/i, note: "Rapid-digesting simple sugar" },
    { name: "Maltodextrin", pattern: /maltodextrin/i, note: "High glycemic carbohydrate additive" },
  ];

  if (goalsSet.has("Lower sugar consumption") || goalsSet.has("Better nutritional balance")) {
    sugarIngredients.forEach((item) => {
      if (item.pattern.test(text)) {
        highlights.push({
          type: "sugar",
          name: item.name,
          goal: "Lower sugar consumption",
          significance: "Added sweetener detected in ingredient formulation.",
          note: item.note,
        });
      }
    });
  }

  // Saturated fat / hydrogenated oils
  if (goalsSet.has("Monitoring saturated fat") || goalsSet.has("General healthy eating")) {
    if (/hydrogenated|partially hydrogenated/i.test(text)) {
      highlights.push({
        type: "fat",
        name: "Hydrogenated Vegetable Oil",
        goal: "Monitoring saturated fat",
        significance: "Hydrogenated oil processing may contribute trans or saturated fatty acids.",
        note: "Watch overall intake.",
      });
    }
    if (/palm oil|palm olein|palmate/i.test(text)) {
      highlights.push({
        type: "fat",
        name: "Palm Oil / Palm Olein",
        goal: "Monitoring saturated fat",
        significance: "High in palmitic saturated fatty acids.",
        note: "Common shelf-stable vegetable fat.",
      });
    }
  }

  // Sodium checks
  if (goalsSet.has("Lower sodium consumption")) {
    if (/\b(salt|iodised salt|sodium chloride|monosodium glutamate|msg|sodium bicarbonate)\b/i.test(text)) {
      highlights.push({
        type: "sodium",
        name: "Added Sodium / Salt Source",
        goal: "Lower sodium consumption",
        significance: "Contains added sodium salts (salt, sodium bicarbonate, or MSG).",
        note: "Contributes to daily sodium intake.",
      });
    }
  }

  // Fitness / Protein / Whole Grains
  if (goalsSet.has("Fitness and muscle building") || goalsSet.has("Healthy weight gain")) {
    if (/whey|casein|soy protein|pea protein|milk solids/i.test(text)) {
      highlights.push({
        type: "protein",
        name: "Protein Enricher (Whey / Milk / Soy)",
        goal: "Fitness and muscle building",
        significance: "Contains concentrated dietary protein source.",
        note: "Supports muscle protein synthesis.",
      });
    }
  }

  // 2. User Allergies / Ingredient Avoidance Check
  if (Array.isArray(allergies)) {
    allergies.forEach((allergy) => {
      const cleanAllergy = allergy.trim().toLowerCase();
      if (!cleanAllergy) return;

      const patterns = {
        gluten: /\b(gluten|wheat|maida|barley|rye|spelt)\b/i,
        dairy: /\b(milk|dairy|butter|cheese|whey|casein|cream|lactose)\b/i,
        nuts: /\b(peanut|almond|cashew|walnut|hazelnut|pistachio|pecan|macadamia)\b/i,
        eggs: /\b(egg|albumen|yolk|egg white)\b/i,
        soy: /\b(soy|soya|soybean|lecithin)\b/i,
        shellfish: /\b(shrimp|prawn|crab|lobster|shellfish)\b/i,
        fish: /\b(fish|salmon|tuna|cod)\b/i,
      };

      const customRegex = patterns[cleanAllergy] || new RegExp(`\\b${cleanAllergy}\\b`, "i");
      if (customRegex.test(text)) {
        allergenMatches.push({
          allergy,
          matchedInText: true,
          warning: `Ingredient list contains or references ${allergy}.`,
        });
      }
    });
  }

  return {
    highlights,
    allergenMatches,
    preferenceMatches,
    hasIngredients: true,
  };
}

/**
 * Performs a comprehensive, personalized nutrition intelligence assessment
 * of a product against the user's active nutrition profile.
 */
export function assessProductWithProfile({ product, nutritionProfile = null, customServingGrams = null }) {
  if (!product) {
    return {
      isValid: false,
      message: "Product data is required for nutrition assessment.",
    };
  }

  // Merge configured thresholds with authoritative defaults
  const defaults = getDefaultThresholds();
  const configured = nutritionProfile?.configuredThresholds || {};
  const activeThresholds = {};

  for (const key of Object.keys(defaults)) {
    activeThresholds[key] = {
      ...defaults[key],
      ...(configured[key] || {}),
      value: configured[key]?.value ?? defaults[key].defaultValue,
      isCustomized: configured[key]?.isCustomized ?? false,
    };
  }

  // Calculate per-100g and per-serving amounts
  const amounts = calculateNutrientAmounts(product, customServingGrams);

  // Evaluate each supported nutrient
  const nutrientAssessments = [];
  const classificationsMap = {};

  for (const [key, thresholdObj] of Object.entries(activeThresholds)) {
    const classification = classifyNutrient({
      key,
      amountPerServing: amounts.perServing[key],
      amountPer100g: amounts.per100g[key],
      thresholdObj,
      servingSizeGrams: amounts.servingSizeGrams,
    });

    classificationsMap[key] = classification;

    nutrientAssessments.push({
      key,
      name: thresholdObj.name,
      unit: thresholdObj.unit,
      scope: thresholdObj.scope,
      amountPer100g: amounts.per100g[key],
      amountPerServing: amounts.perServing[key],
      thresholdValue: thresholdObj.value,
      isCustomized: thresholdObj.isCustomized,
      basis: thresholdObj.basis,
      classification: classification.status,
      level: classification.level,
      explanation: classification.explanation,
    });
  }

  // Health goals & preferences context
  const healthGoals = Array.isArray(nutritionProfile?.healthGoals) && nutritionProfile.healthGoals.length > 0
    ? nutritionProfile.healthGoals
    : ["General healthy eating"];

  const ingredientAnalysis = analyzeIngredientsForGoals({
    ingredientsText: product.ingredientsText || product.ingredients || "",
    healthGoals,
    allergies: nutritionProfile?.allergies || [],
    dietaryPreferences: nutritionProfile?.dietaryPreferences || [],
  });

  // Calculate adult BMI if biometrics provided
  const bmiAssessment = calculateAdultBmi({
    heightCm: nutritionProfile?.heightCm,
    weightKg: nutritionProfile?.currentWeightKg,
    age: nutritionProfile?.age,
    sex: nutritionProfile?.sex,
  });

  // Synthesize a personalized, nuanced summary without simplistic labeling
  const summarySentences = [];
  const primaryGoal = healthGoals[0] || "General healthy eating";

  const sugarClass = classificationsMap.sugar?.status;
  const proteinClass = classificationsMap.protein?.status;
  const satFatClass = classificationsMap.saturatedFat?.status;
  const sodiumClass = classificationsMap.sodium?.status;
  const calClass = classificationsMap.calories?.status;

  if (healthGoals.includes("Lower sugar consumption")) {
    if (sugarClass === "High") {
      summarySentences.push(
        `High sugar (${amounts.perServing.sugar}g/serving) relative to your configured threshold of ${activeThresholds.sugar.value}g.`
      );
    } else if (sugarClass === "Low") {
      summarySentences.push(
        `This product fits your selected sugar threshold for the serving size of ${amounts.servingSizeText} (${amounts.perServing.sugar}g sugar).`
      );
    } else if (sugarClass === "Unknown") {
      summarySentences.push("Sugar content is not specified on this product label.");
    }
  }

  if (healthGoals.includes("Fitness and muscle building")) {
    if (proteinClass === "High") {
      summarySentences.push(
        `Good protein density (${amounts.perServing.protein}g/serving) supporting your fitness goal.`
      );
    } else if (proteinClass === "Low") {
      summarySentences.push(
        `Relatively low in protein (${amounts.perServing.protein ?? 0}g/serving) relative to your threshold of ${activeThresholds.protein.value}g.`
      );
    }
  }

  if (healthGoals.includes("Lower sodium consumption")) {
    if (sodiumClass === "High") {
      summarySentences.push(
        `High sodium (${amounts.perServing.sodium}mg/serving) relative to your configured screening threshold of ${activeThresholds.sodium.value}mg.`
      );
    } else if (sodiumClass === "Unknown") {
      summarySentences.push("Unable to assess sodium because the nutrition value is unavailable on this product label.");
    }
  }

  // General healthy eating or balance
  if (summarySentences.length === 0) {
    const pros = [];
    const cautions = [];

    if (proteinClass === "High") pros.push(`good protein (${amounts.perServing.protein}g)`);
    if (classificationsMap.fiber?.status === "High") pros.push(`source of fiber (${amounts.perServing.fiber}g)`);
    if (sugarClass === "Low") pros.push("low sugar");

    if (sugarClass === "High") cautions.push(`high sugar (${amounts.perServing.sugar}g)`);
    if (satFatClass === "High") cautions.push(`high saturated fat (${amounts.perServing.saturatedFat}g)`);
    if (sodiumClass === "High") cautions.push(`high sodium (${amounts.perServing.sodium}mg)`);

    if (pros.length > 0 && cautions.length > 0) {
      summarySentences.push(
        `Balanced consideration: This product provides ${pros.join(", ")}, but note that it is ${cautions.join(", ")} per serving.`
      );
    } else if (cautions.length > 0) {
      summarySentences.push(
        `Contains ${cautions.join(", ")} per serving relative to your configured screening preferences.`
      );
    } else if (pros.length > 0) {
      summarySentences.push(
        `Nutrient profile aligns well with your preferences, featuring ${pros.join(", ")}.`
      );
    } else {
      summarySentences.push(
        `Nutritional evaluation based on your selected ${amounts.servingSizeText} serving size.`
      );
    }
  }

  // Add allergen alert if any
  if (ingredientAnalysis.allergenMatches.length > 0) {
    const names = ingredientAnalysis.allergenMatches.map((m) => m.allergy).join(", ");
    summarySentences.push(`⚠️ Contains ingredients matching your declared allergens: ${names}.`);
  }

  // ── Overall Health Classification Algorithm ──
  const healthVerdict = evaluateOverallHealthVerdict({
    amounts,
    activeThresholds,
    classificationsMap,
    product,
    nutritionProfile,
  });

  return {
    isValid: true,
    servingInfo: amounts,
    summary: summarySentences.join(" "),
    primaryGoal,
    userGoals: healthGoals,
    healthVerdict,
    overallHealthVerdict: healthVerdict.status, // "healthy" | "unhealthy" | "caution"
    nutrients: nutrientAssessments,
    classifications: classificationsMap,
    ingredientsAnalysis: ingredientAnalysis,
    bmiAssessment,
    isPersonalized: Boolean(nutritionProfile?.onboardingCompleted),
    verificationStatus: product.source?.includes("Verified")
      ? "Verified Manufacturer Data"
      : product.source?.includes("AI")
      ? "AI Extracted (Unverified)"
      : "Open Food Facts Crowdsourced",
    sugarGuidance: {
      rule: "WHO Free Sugar Guideline (2015)",
      freeSugarBenchmark5Percent: 25,
      freeSugarBenchmark10Percent: 50,
      note: "WHO recommends limiting free sugars to <10% (ideally <5%) of total daily energy intake. Packaged food labels report total sugars unless added sugars are declared.",
    },
    disclaimer:
      "Nutritional screening thresholds are personal reference filters based on authoritative dietary recommendations (WHO, EFSA). They do not constitute a medical diagnosis or dietitian prescription.",
  };
}

/**
 * Robust classification algorithm that determines whether an item is Healthy or Unhealthy
 * based upon:
 * 1. AI-expanded excluded ingredients (e.g. sugar -> maltodextrin, dextrose, etc.)
 * 2. User-configured nutrient screening thresholds (sugar, sat fat, sodium, calories, protein, fiber)
 */
export function evaluateOverallHealthVerdict({
  amounts,
  activeThresholds,
  classificationsMap = {},
  product,
  nutritionProfile = null,
}) {
  const rawIngText = String(
    product?.ingredientsText || product?.ingredients || product?.ingredients_text || ""
  ).toLowerCase();

  // ── 1. Critical Check: Excluded Ingredients (Hard override) ──
  const excludedRules = Array.isArray(nutritionProfile?.excludedIngredients)
    ? nutritionProfile.excludedIngredients
    : [];

  const matchedExclusions = [];

  for (const rule of excludedRules) {
    const rootName = String(rule.name || "").toLowerCase().trim();
    const aliases = Array.isArray(rule.expandedAliases) ? rule.expandedAliases : [];
    const checkTerms = Array.from(new Set([rootName, ...aliases]))
      .map((t) => String(t).toLowerCase().trim())
      .filter((t) => t.length >= 3);

    for (const term of checkTerms) {
      const escaped = term.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`\\b${escaped}\\b`, "i");
      if (regex.test(rawIngText) || rawIngText.includes(term)) {
        matchedExclusions.push({
          ruleName: rule.name,
          matchedIngredient: term,
          isAiExpanded: term !== rootName,
        });
        break; // Stop at first match for this exclusion rule
      }
    }
  }

  // Also check declared user allergies
  const allergies = Array.isArray(nutritionProfile?.allergies) ? nutritionProfile.allergies : [];
  const matchedAllergies = [];
  for (const allergy of allergies) {
    if (allergy && String(allergy).trim().length >= 3) {
      const aLower = String(allergy).toLowerCase().trim();
      const escaped = aLower.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`\\b${escaped}\\b`, "i");
      if (regex.test(rawIngText) || rawIngText.includes(aLower)) {
        matchedAllergies.push(allergy);
      }
    }
  }

  // If ANY excluded ingredient or allergy is found: CATEGORIZE AS UNHEALTHY
  if (matchedExclusions.length > 0) {
    const details = matchedExclusions
      .map((m) =>
        m.isAiExpanded
          ? `${m.matchedIngredient} (Derived from excluded '${m.ruleName}' via AI)`
          : `${m.matchedIngredient} (Matches your exclusion '${m.ruleName}')`
      )
      .join(", ");

    return {
      status: "unhealthy",
      badgeText: "Unhealthy (Excluded Ingredient Detected)",
      score: 15,
      isExclusionViolation: true,
      matchedExclusions,
      matchedAllergies,
      verdictReason: `Contains forbidden ingredient: ${details}`,
      summary: `Categorized as UNHEALTHY: Contains ${details}.`,
    };
  }

  if (matchedAllergies.length > 0) {
    return {
      status: "unhealthy",
      badgeText: "Unhealthy (Allergen Detected)",
      score: 10,
      isExclusionViolation: true,
      matchedExclusions: [],
      matchedAllergies,
      verdictReason: `Contains declared allergens: ${matchedAllergies.join(", ")}`,
      summary: `Categorized as UNHEALTHY: Contains declared allergen (${matchedAllergies.join(", ")}) matching your profile.`,
    };
  }

  // ── 2. Nutrient Screening Thresholds Check ──
  const exceededLimits = [];
  let penaltyPoints = 0;
  let bonusPoints = 0;

  // Check Sugar
  const sugarVal = amounts?.perServing?.sugar ?? amounts?.per100g?.sugar;
  const sugarThreshold = Number(activeThresholds?.sugar?.value ?? 12.5);
  if (sugarVal !== undefined && sugarVal !== null && !isNaN(Number(sugarVal))) {
    const s = Number(sugarVal);
    if (s > sugarThreshold * 1.5) {
      penaltyPoints += 2.5;
      exceededLimits.push({ name: "Sugar", val: s, limit: sugarThreshold, unit: "g" });
    } else if (s > sugarThreshold) {
      penaltyPoints += 1.5;
      exceededLimits.push({ name: "Sugar", val: s, limit: sugarThreshold, unit: "g" });
    }
  }

  // Check Saturated Fat
  const satFatVal = amounts?.perServing?.saturatedFat ?? amounts?.per100g?.saturatedFat;
  const satFatThreshold = Number(activeThresholds?.saturatedFat?.value ?? 3.0);
  if (satFatVal !== undefined && satFatVal !== null && !isNaN(Number(satFatVal))) {
    const sf = Number(satFatVal);
    if (sf > satFatThreshold * 1.5) {
      penaltyPoints += 2.0;
      exceededLimits.push({ name: "Saturated Fat", val: sf, limit: satFatThreshold, unit: "g" });
    } else if (sf > satFatThreshold) {
      penaltyPoints += 1.0;
      exceededLimits.push({ name: "Saturated Fat", val: sf, limit: satFatThreshold, unit: "g" });
    }
  }

  // Check Sodium
  const sodiumVal = amounts?.perServing?.sodium ?? amounts?.per100g?.sodium;
  const sodiumThreshold = Number(activeThresholds?.sodium?.value ?? 300);
  if (sodiumVal !== undefined && sodiumVal !== null && !isNaN(Number(sodiumVal))) {
    const sod = Number(sodiumVal);
    if (sod > sodiumThreshold * 1.5) {
      penaltyPoints += 2.0;
      exceededLimits.push({ name: "Sodium", val: sod, limit: sodiumThreshold, unit: "mg" });
    } else if (sod > sodiumThreshold) {
      penaltyPoints += 1.0;
      exceededLimits.push({ name: "Sodium", val: sod, limit: sodiumThreshold, unit: "mg" });
    }
  }

  // Check Calories
  const calVal = amounts?.perServing?.calories ?? amounts?.per100g?.calories;
  const calThreshold = Number(activeThresholds?.calories?.value ?? 250);
  if (calVal !== undefined && calVal !== null && !isNaN(Number(calVal))) {
    const c = Number(calVal);
    if (c > calThreshold * 1.6) {
      penaltyPoints += 1.0;
      exceededLimits.push({ name: "Calories", val: c, limit: calThreshold, unit: "kcal" });
    }
  }

  // Check Protein (Positive Nutrient)
  const proVal = amounts?.perServing?.protein ?? amounts?.per100g?.protein;
  const proThreshold = Number(activeThresholds?.protein?.value ?? 10.0);
  if (proVal !== undefined && Number(proVal) >= proThreshold) {
    bonusPoints += 1.5;
  }

  // Check Fiber (Positive Nutrient)
  const fibVal = amounts?.perServing?.fiber ?? amounts?.per100g?.fiber;
  const fibThreshold = Number(activeThresholds?.fiber?.value ?? 3.0);
  if (fibVal !== undefined && Number(fibVal) >= fibThreshold) {
    bonusPoints += 1.0;
  }

  const netScore = Math.max(10, Math.min(100, Math.round(85 - penaltyPoints * 18 + bonusPoints * 10)));

  // Categorize as UNHEALTHY if multiple thresholds are breached or penalty is high
  if (penaltyPoints >= 2.0 || exceededLimits.length >= 2) {
    const names = exceededLimits.map((e) => `${e.name} (${e.val}${e.unit} vs limit ${e.limit}${e.unit})`).join(", ");
    return {
      status: "unhealthy",
      badgeText: "Unhealthy (Exceeds Thresholds)",
      score: netScore,
      isExclusionViolation: false,
      matchedExclusions: [],
      matchedAllergies: [],
      exceededLimits,
      verdictReason: `Exceeds your screening threshold for: ${names}`,
      summary: `Categorized as UNHEALTHY: ${names}.`,
    };
  }

  if (penaltyPoints >= 1.0) {
    const names = exceededLimits.map((e) => `${e.name} (${e.val}${e.unit})`).join(", ");
    return {
      status: "caution",
      badgeText: "Moderate (Threshold Caution)",
      score: netScore,
      isExclusionViolation: false,
      matchedExclusions: [],
      matchedAllergies: [],
      exceededLimits,
      verdictReason: `Slightly exceeds threshold for: ${names}`,
      summary: `Caution: ${names} exceeds your configured threshold.`,
    };
  }

  return {
    status: "healthy",
    badgeText: "Healthy (Fits Your Thresholds)",
    score: netScore,
    isExclusionViolation: false,
    matchedExclusions: [],
    matchedAllergies: [],
    exceededLimits: [],
    verdictReason: "All nutrients comply with your configured screening thresholds",
    summary: "Categorized as HEALTHY: Aligns with your configured screening limits and contains no excluded ingredients.",
  };
}

export default {
  AUTHORITATIVE_STANDARDS,
  getDefaultThresholds,
  calculateAdultBmi,
  classifyNutrient,
  calculateNutrientAmounts,
  analyzeIngredientsForGoals,
  assessProductWithProfile,
  evaluateOverallHealthVerdict,
};
