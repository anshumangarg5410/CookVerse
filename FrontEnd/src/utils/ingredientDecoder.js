import { INGREDIENT_KNOWLEDGE_BASE } from "../data/ingredientDecoderData.js";

/**
 * Build inverted lookup indexes for fast and reliable matching
 */
const E_NUMBER_MAP = new Map();
const ALIAS_MAP = new Map();

// Populate indexes once on module load
Object.entries(INGREDIENT_KNOWLEDGE_BASE).forEach(([key, entry]) => {
  // Key itself
  ALIAS_MAP.set(normalizeText(key), entry);

  // Display Name
  ALIAS_MAP.set(normalizeText(entry.displayName), entry);

  // Aliases
  if (Array.isArray(entry.aliases)) {
    entry.aliases.forEach((alias) => {
      ALIAS_MAP.set(normalizeText(alias), entry);
    });
  }

  // E-Numbers and INS codes
  if (Array.isArray(entry.eNumbers)) {
    entry.eNumbers.forEach((code) => {
      const cleanCode = normalizeCode(code);
      if (cleanCode) {
        E_NUMBER_MAP.set(cleanCode, entry);
      }
    });
  }
});

/**
 * Normalize text for matching:
 * - Lowercase
 * - Convert British/American variants
 * - Strip punctuation and redundant whitespace
 */
export function normalizeText(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .toLowerCase()
    .replace(/flavour/g, "flavor")
    .replace(/colour/g, "color")
    .replace(/soya/g, "soy")
    .replace(/iodised/g, "iodized")
    .replace(/sulph/g, "sulf")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalize an E-number or INS code into a standard key (e.g. "e322", "e500ii")
 */
export function normalizeCode(rawCode) {
  if (!rawCode || typeof rawCode !== "string") return "";
  const cleaned = rawCode
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^ins/, "e")
    .replace(/^e/, "e");

  // Ensure prefix is 'e' followed by digits
  if (/^\d/.test(cleaned)) {
    return `e${cleaned}`;
  }
  return cleaned;
}

/**
 * Extract E-numbers and INS numbers from raw ingredient text
 * E.g., "INS 500(ii)", "E150d", "INS 322", "E-330"
 */
export function extractCodes(text) {
  if (!text || typeof text !== "string") return [];
  const regex = /(?:ins|e)[- \t]*([0-9]{3,4}[a-z]?(?:\([i-v]+\))?)/gi;
  const matches = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    const normalized = normalizeCode(match[0]);
    if (normalized) matches.push(normalized);
  }
  return matches;
}

/**
 * Split a continuous packaging ingredient string into individual ingredients,
 * strictly preserving sub-ingredients inside parentheses and brackets.
 * 
 * Example:
 * "Sugar, Vegetable Oil (Palm, Palm Kernel), Emulsifier (INS 322), Salt."
 * -> ["Sugar", "Vegetable Oil (Palm, Palm Kernel)", "Emulsifier (INS 322)", "Salt"]
 */
export function splitIngredientList(rawText) {
  if (!rawText || typeof rawText !== "string") return [];

  // Strip leading prefixes like "Ingredients:" or "INGREDIENTS:"
  let cleaned = rawText.replace(/^(ingredients\s*[:\-]\s*)/i, "").trim();

  // Strip trailing period if present
  if (cleaned.endsWith(".")) {
    cleaned = cleaned.slice(0, -1);
  }

  const items = [];
  let current = "";
  let depth = 0;

  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (char === "(" || char === "[" || char === "{") {
      depth++;
      current += char;
    } else if (char === ")" || char === "]" || char === "}") {
      depth = Math.max(0, depth - 1);
      current += char;
    } else if (
      (char === "," || char === ";" || char === "•" || char === "·" || char === "\n") &&
      depth === 0
    ) {
      const trimmed = current.trim();
      if (trimmed) items.push(trimmed);
      current = "";
    } else {
      current += char;
    }
  }

  const finalTrimmed = current.trim();
  if (finalTrimmed) items.push(finalTrimmed);

  return items;
}

/**
 * Decode an individual ingredient from raw text
 */
export function decodeIngredient(rawIngredient) {
  if (!rawIngredient || typeof rawIngredient !== "string") {
    return {
      rawName: "",
      matched: false,
      displayName: "Unknown",
      shortExplanation: "Explanation unavailable",
      category: "Ingredient",
      whatItIs: "Detailed explanation is currently unavailable for this specific ingredient.",
      whyItIsUsed: "Used according to declared manufacturing specifications.",
      whatToKnow: "Check physical packaging for region-specific formulations.",
      sources: [],
    };
  }

  const rawName = rawIngredient.trim();

  // 1. Check for E-number / INS code matches
  const extractedCodes = extractCodes(rawName);
  for (const code of extractedCodes) {
    if (E_NUMBER_MAP.has(code)) {
      const entry = E_NUMBER_MAP.get(code);
      return {
        rawName,
        matched: true,
        displayName: entry.displayName,
        shortExplanation: entry.shortExplanation,
        category: entry.category,
        whatItIs: entry.whatItIs,
        whyItIsUsed: entry.whyItIsUsed,
        whatToKnow: entry.whatToKnow,
        sources: entry.sources || [],
      };
    }
  }

  // 2. Direct normalized alias match
  const normalized = normalizeText(rawName);
  if (ALIAS_MAP.has(normalized)) {
    const entry = ALIAS_MAP.get(normalized);
    return {
      rawName,
      matched: true,
      displayName: entry.displayName,
      shortExplanation: entry.shortExplanation,
      category: entry.category,
      whatItIs: entry.whatItIs,
      whyItIsUsed: entry.whyItIsUsed,
      whatToKnow: entry.whatToKnow,
      sources: entry.sources || [],
    };
  }

  // 3. Sub-string match prioritizing specific entries over generic categories
  // E.g. "Emulsifiers (Lecithin of Soya Origin (INS 322))" -> match lecithin before emulsifier
  const allEntries = Object.values(INGREDIENT_KNOWLEDGE_BASE);

  // First pass: specific ingredients
  for (const entry of allEntries) {
    if (entry.category === "Food Additive") continue; // save generic additives for 2nd pass

    const candidatePhrases = [
      entry.displayName,
      ...(entry.aliases || []),
    ].map(normalizeText);

    for (const phrase of candidatePhrases) {
      if (!phrase || phrase.length < 3) continue;
      // Word boundary regex check
      const regex = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "i");
      if (regex.test(normalized)) {
        return {
          rawName,
          matched: true,
          displayName: entry.displayName,
          shortExplanation: entry.shortExplanation,
          category: entry.category,
          whatItIs: entry.whatItIs,
          whyItIsUsed: entry.whyItIsUsed,
          whatToKnow: entry.whatToKnow,
          sources: entry.sources || [],
        };
      }
    }
  }

  // Second pass: general categories (e.g. "Emulsifier", "Preservative", "Raising Agents")
  for (const entry of allEntries) {
    if (entry.category !== "Food Additive" && entry.category !== "Raising Agent") continue;

    const candidatePhrases = [
      entry.displayName,
      ...(entry.aliases || []),
    ].map(normalizeText);

    for (const phrase of candidatePhrases) {
      if (!phrase || phrase.length < 3) continue;
      const regex = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "i");
      if (regex.test(normalized)) {
        return {
          rawName,
          matched: true,
          displayName: entry.displayName,
          shortExplanation: entry.shortExplanation,
          category: entry.category,
          whatItIs: entry.whatItIs,
          whyItIsUsed: entry.whyItIsUsed,
          whatToKnow: entry.whatToKnow,
          sources: entry.sources || [],
        };
      }
    }
  }

  // 4. Fallback: Unknown ingredient
  return {
    rawName,
    matched: false,
    displayName: rawName,
    shortExplanation: "Explanation unavailable",
    category: "Ingredient",
    whatItIs: "Detailed explanation is currently unavailable for this specific ingredient in our verified knowledge base.",
    whyItIsUsed: "Manufacturers use diverse ingredients for flavor, preservation, nutritional balance, or structural integrity.",
    whatToKnow: "Ingredient formulations can vary significantly by brand and region. Please check packaging certifications if you have specific dietary needs.",
    sources: [],
  };
}

/**
 * Decode an entire raw ingredient list string
 */
export function decodeAllIngredients(rawText) {
  const list = splitIngredientList(rawText);
  return list.map((item) => decodeIngredient(item));
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
