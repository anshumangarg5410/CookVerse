import { INGREDIENT_KNOWLEDGE_BASE, IngredientInfo } from "../data/ingredientDecoderData";

export interface DecodedIngredientItem {
  rawName: string;
  matched: boolean;
  displayName: string;
  shortExplanation: string;
  category: string;
  whatItIs: string;
  whyItIsUsed: string;
  whatToKnow: string;
  sources: string[];
}

const E_NUMBER_MAP = new Map<string, IngredientInfo>();
const ALIAS_MAP = new Map<string, IngredientInfo>();

Object.entries(INGREDIENT_KNOWLEDGE_BASE).forEach(([key, entry]) => {
  ALIAS_MAP.set(normalizeText(key), entry);
  ALIAS_MAP.set(normalizeText(entry.displayName), entry);

  if (Array.isArray(entry.aliases)) {
    entry.aliases.forEach((alias) => {
      ALIAS_MAP.set(normalizeText(alias), entry);
    });
  }

  if (Array.isArray(entry.eNumbers)) {
    entry.eNumbers.forEach((code) => {
      const cleanCode = normalizeCode(code);
      if (cleanCode) {
        E_NUMBER_MAP.set(cleanCode, entry);
      }
    });
  }
});

export function normalizeText(text: string): string {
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

export function normalizeCode(rawCode: string): string {
  if (!rawCode || typeof rawCode !== "string") return "";
  const cleaned = rawCode
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^ins/, "e")
    .replace(/^e/, "e");

  if (/^\d/.test(cleaned)) {
    return `e${cleaned}`;
  }
  return cleaned;
}

export function extractCodes(text: string): string[] {
  if (!text || typeof text !== "string") return [];
  const regex = /(?:ins|e)[- \t]*([0-9]{3,4}[a-z]?(?:\([i-v]+\))?)/gi;
  const matches: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const normalized = normalizeCode(match[0]);
    if (normalized) matches.push(normalized);
  }
  return matches;
}

export function splitIngredientList(rawText: string): string[] {
  if (!rawText || typeof rawText !== "string") return [];

  let cleaned = rawText.replace(/^(ingredients\s*[:\-]\s*)/i, "").trim();

  if (cleaned.endsWith(".")) {
    cleaned = cleaned.slice(0, -1);
  }

  const items: string[] = [];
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

export function decodeIngredient(rawIngredient: string): DecodedIngredientItem {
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

  // 1. E-number / INS code matches
  const codes = extractCodes(rawName);
  for (const code of codes) {
    if (E_NUMBER_MAP.has(code)) {
      const entry = E_NUMBER_MAP.get(code)!;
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
    const entry = ALIAS_MAP.get(normalized)!;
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

  // 3. Sub-string search prioritizing specific entries over generic categories
  const allEntries = Object.values(INGREDIENT_KNOWLEDGE_BASE);

  for (const entry of allEntries) {
    if (entry.category === "Food Additive") continue;

    const phrases = [entry.displayName, ...(entry.aliases || [])].map(normalizeText);

    for (const phrase of phrases) {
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

  // General categories fallback
  for (const entry of allEntries) {
    if (entry.category !== "Food Additive" && entry.category !== "Raising Agent") continue;

    const phrases = [entry.displayName, ...(entry.aliases || [])].map(normalizeText);

    for (const phrase of phrases) {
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

  // 4. Unknown fallback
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

export function decodeAllIngredients(rawText: string): DecodedIngredientItem[] {
  const list = splitIngredientList(rawText);
  return list.map((item) => decodeIngredient(item));
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
