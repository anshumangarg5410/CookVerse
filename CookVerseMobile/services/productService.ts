import { ScannedProduct, ProductHistoryItem } from "../types";
import { API_ENDPOINTS } from "../constants/api";
import { authService } from "./authService";
import { apiFetch } from "./apiClient";
import { storage } from "../utils/storage";

const LOCAL_SCAN_HISTORY_KEY = "cookverse_recent_scans_v1";

async function authenticatedMobileFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const token = await authService.getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const finalOptions: RequestInit = {
    ...options,
    headers,
  };

  return apiFetch(endpoint, finalOptions, { retryColdStart: true });
}

/**
 * Normalizes backend product payload into ScannedProduct
 */
function normalizeProduct(raw: any, barcode: string): ScannedProduct {
  const nut = raw.nutritionPer100g || raw.nutriments || {};
  const calories =
    raw.nutritionPer100g?.calories ??
    raw.nutriments?.energy ??
    raw.nutriments?.["energy-kcal_100g"] ??
    null;
  const protein =
    raw.nutritionPer100g?.protein ??
    raw.nutriments?.protein ??
    null;
  const carbohydrates =
    raw.nutritionPer100g?.carbohydrates ??
    raw.nutriments?.carbohydrates ??
    null;
  const sugar =
    raw.nutritionPer100g?.sugar ??
    raw.nutriments?.sugars ??
    null;
  const totalFat =
    raw.nutritionPer100g?.totalFat ??
    raw.nutriments?.fat ??
    null;
  const saturatedFat =
    raw.nutritionPer100g?.saturatedFat ??
    raw.nutriments?.saturatedFat ??
    null;
  const transFat =
    raw.nutritionPer100g?.transFat ??
    raw.nutriments?.transFat ??
    null;
  const fibre =
    raw.nutritionPer100g?.fibre ??
    raw.nutriments?.fiber ??
    null;
  const sodium =
    raw.nutritionPer100g?.sodium ??
    raw.nutriments?.sodium ??
    null;
  const salt =
    raw.nutritionPer100g?.salt ??
    raw.nutriments?.salt ??
    null;

  return {
    barcode: String(raw.barcode || barcode).trim(),
    name: raw.name || raw.productName || "Product " + barcode,
    productName: raw.productName || raw.name || "Product " + barcode,
    brand: raw.brand || "Brand not specified",
    quantity: raw.quantity || raw.servingSize || null,
    servingSize: raw.servingSize || "per 100 g",
    imageUrl: raw.imageUrl || raw.image_url || null,
    source: raw.source || "Open Food Facts",
    nutritionPer100g: {
      calories,
      protein,
      carbohydrates,
      sugar,
      totalFat,
      saturatedFat,
      transFat,
      fibre,
      sodium,
      salt,
    },
    nutriments: {
      energy: calories,
      protein,
      carbohydrates,
      sugars: sugar,
      fat: totalFat,
      saturatedFat,
      transFat,
      fiber: fibre,
      salt,
      sodium,
    },
    ingredients: raw.ingredients || raw.ingredientsText || null,
    ingredientsText: raw.ingredientsText || raw.ingredients || null,
    allergens: Array.isArray(raw.allergens) ? raw.allergens : [],
    labels: Array.isArray(raw.labels) ? raw.labels : [],
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    analysis: raw.analysis || { warnings: [] },
    dietary: raw.dietary || {},
    overallAssessment: raw.overallAssessment || {
      level: "good",
      title: "Product details ready",
      description: "Information sourced from Open Food Facts database.",
    },
    personalizedAssessment: raw.personalizedAssessment || null,
    isVerified: !!raw.isVerified,
    confidence: raw.confidence,
    isSaved: !!raw.isSaved,
  };
}

export const productService = {
  /**
   * Look up a product by barcode through the CookVerse backend (Open Food Facts integration)
   */
  async getProductByBarcode(barcode: string): Promise<ScannedProduct | null> {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return null;

    try {
      // 1. Try primary products endpoint
      const primaryUrl = `${API_ENDPOINTS.PRODUCT_BY_BARCODE}/${encodeURIComponent(cleanBarcode)}`;
      const res = await authenticatedMobileFetch(primaryUrl, { method: "GET" });

      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.product) {
          const prod = normalizeProduct(json.data.product, cleanBarcode);
          if (json.data.assessment) {
            prod.personalizedAssessment = json.data.assessment;
          }
          return prod;
        }
      }

      // 2. Try scanner endpoint fallback
      const scannerUrl = `${API_ENDPOINTS.SCANNER_BY_BARCODE}/${encodeURIComponent(cleanBarcode)}`;
      const scannerRes = await authenticatedMobileFetch(scannerUrl, { method: "GET" });

      if (scannerRes.ok) {
        const json = await scannerRes.json();
        if (json.data && json.data.product) {
          const prod = normalizeProduct(json.data.product, cleanBarcode);
          if (json.data.assessment) {
            prod.personalizedAssessment = json.data.assessment;
          }
          return prod;
        }
      }
    } catch (err) {
      console.warn(`[productService] Lookup for ${cleanBarcode} failed:`, err);
    }

    return null;
  },

  /**
   * Evaluate a product deterministically against the user's nutritional profile
   */
  async assessProduct(product: any, servingGrams: number = 100): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_ASSESS, {
        method: "POST",
        body: JSON.stringify({ product, servingGrams }),
      });
      if (res.ok) {
        const json = await res.json();
        return json;
      }
    } catch (err) {
      console.warn("[productService] assessProduct failed:", err);
    }
    return { success: false };
  },

  /**
   * Extract packaging nutrition panel with Gemini Vision (Unverified)
   */
  async extractPackagingLabel(params: { imageBase64: string; userNotes?: string }): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_EXTRACT_LABEL, {
        method: "POST",
        body: JSON.stringify(params),
      });
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json().catch(() => null);
      throw new Error(err?.message || "Failed to extract label");
    } catch (err) {
      console.warn("[productService] extractPackagingLabel failed:", err);
      throw err;
    }
  },

  /**
   * Ask AI nutrition question regarding a scanned product
   */
  async askProductNutrition(params: {
    product?: any;
    userQuestion?: string;
    question?: string;
    barcode?: string;
    productName?: string;
    productSummary?: any;
    assessment?: any;
    healthGoals?: string[];
  }): Promise<any> {
    try {
      const payload = {
        product: params.product || {
          barcode: params.barcode,
          name: params.productName,
          productName: params.productName,
          ...params.productSummary,
        },
        userQuestion: params.userQuestion || params.question || "Analyze this food product's nutrition and ingredients.",
        healthGoals: params.healthGoals || [],
      };

      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_ASK_NUTRITION, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json().catch(() => null);
      throw new Error(err?.message || "Failed to get AI answer");
    } catch (err) {
      console.warn("[productService] askProductNutrition failed:", err);
      throw err;
    }
  },

  /**
   * Add an ingredient exclusion with AI alias expansion
   */
  async addExcludedIngredient(ingredientName: string): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.NUTRITION_EXCLUSIONS, {
        method: "POST",
        body: JSON.stringify({ ingredientName }),
      });
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json().catch(() => null);
      throw new Error(err?.message || "Failed to add ingredient exclusion");
    } catch (err) {
      console.warn("[productService] addExcludedIngredient failed:", err);
      throw err;
    }
  },

  /**
   * Remove an ingredient exclusion rule
   */
  async removeExcludedIngredient(name: string): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(
        `${API_ENDPOINTS.NUTRITION_EXCLUSIONS}/${encodeURIComponent(name)}`,
        {
          method: "DELETE",
        }
      );
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json().catch(() => null);
      throw new Error(err?.message || "Failed to delete ingredient exclusion");
    } catch (err) {
      console.warn("[productService] removeExcludedIngredient failed:", err);
      throw err;
    }
  },

  /**
   * Expand ingredient exclusion using AI
   */
  async expandIngredientExclusion(ingredientName: string): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.AI_EXPAND_EXCLUSIONS, {
        method: "POST",
        body: JSON.stringify({ ingredientName }),
      });
      if (res.ok) {
        return await res.json();
      }
      return { success: false, aliases: [] };
    } catch (err) {
      console.warn("[productService] expandIngredientExclusion failed:", err);
      return { success: false, aliases: [] };
    }
  },

  /**
   * Estimate food nutrition using Gemini AI
   */
  async estimateFoodNutrition(params: {
    foodName: string;
    servingSize?: string;
    brand?: string;
  }): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.AI_ESTIMATE_NUTRITION, {
        method: "POST",
        body: JSON.stringify(params),
      });
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json().catch(() => null);
      throw new Error(err?.message || "Failed to estimate food nutrition");
    } catch (err) {
      console.warn("[productService] estimateFoodNutrition failed:", err);
      throw err;
    }
  },

  /**
   * Fetch current user's nutrition profile
   */
  async getNutritionProfile(): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.NUTRITION_PROFILE, {
        method: "GET",
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("[productService] getNutritionProfile failed:", err);
    }
    return { success: false };
  },

  /**
   * Update user's nutrition profile
   */
  async updateNutritionProfile(profileData: any): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.NUTRITION_PROFILE, {
        method: "PUT",
        body: JSON.stringify(profileData),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("[productService] updateNutritionProfile failed:", err);
    }
    return { success: false };
  },

  /**
   * Reset nutrition thresholds to WHO/authoritative defaults
   */
  async resetNutritionThresholds(): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.NUTRITION_PROFILE_RESET, {
        method: "POST",
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("[productService] resetNutritionThresholds failed:", err);
    }
    return { success: false };
  },

  /**
   * Get recent scan history (merges backend API with local device storage)
   */
  async getScanHistory(): Promise<ProductHistoryItem[]> {
    let localItems: ProductHistoryItem[] = [];
    try {
      const stored = await storage.getItem(LOCAL_SCAN_HISTORY_KEY);
      if (stored) {
        localItems = JSON.parse(stored);
      }
    } catch {}

    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_HISTORY, { method: "GET" });
      if (res.ok) {
        const json = await res.json();
        const serverHistory = json.data?.history || [];
        if (Array.isArray(serverHistory) && serverHistory.length > 0) {
          const seen = new Set<string>();
          const combined: ProductHistoryItem[] = [];
          for (const item of [...serverHistory, ...localItems]) {
            const code = String(item.barcode).trim();
            if (code && !seen.has(code)) {
              seen.add(code);
              combined.push(item);
            }
          }
          return combined.slice(0, 30);
        }
      }
    } catch {}

    return localItems;
  },

  /**
   * Record scanned product in scan history (both locally and backend)
   */
  async saveProductToHistory(product: ScannedProduct): Promise<boolean> {
    if (!product || !product.barcode) return false;

    const historyItem: ProductHistoryItem = {
      barcode: product.barcode,
      name: product.name,
      productName: product.productName || product.name,
      brand: product.brand,
      imageUrl: product.imageUrl,
      scannedAt: new Date().toISOString(),
    };

    // 1. Save locally immediately
    try {
      const stored = await storage.getItem(LOCAL_SCAN_HISTORY_KEY);
      let list: ProductHistoryItem[] = stored ? JSON.parse(stored) : [];
      list = list.filter((item) => item.barcode !== product.barcode);
      list.unshift(historyItem);
      await storage.setItem(LOCAL_SCAN_HISTORY_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (err) {
      console.warn("[productService] Local storage write error:", err);
    }

    // 2. Sync with backend API
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_HISTORY, {
        method: "POST",
        body: JSON.stringify({ product }),
      });
      return res.ok;
    } catch (err) {
      console.warn("[productService] Failed to record server scan history:", err);
      return false;
    }
  },

  /**
   * Toggle product favorite
   */
  async toggleProductFavorite(product: ScannedProduct): Promise<boolean> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_FAVORITES, {
        method: "POST",
        body: JSON.stringify({ product }),
      });
      if (res.ok) {
        const json = await res.json();
        return !!json.data?.isSaved;
      }
    } catch (err) {
      console.warn("[productService] Failed to toggle favorite:", err);
    }
    return false;
  },

  /**
   * Submit text or label image for ingredient & allergen analysis
   */
  async analyzeIngredientLabel(params: { text?: string; imageBase64?: string }): Promise<any> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_LABEL_ANALYSIS, {
        method: "POST",
        body: JSON.stringify(params),
      });
      if (res.ok) {
        return await res.json();
      }
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || "Label analysis failed");
    } catch (err: any) {
      console.warn("[productService] Label analysis error:", err);
      throw err;
    }
  },
};

