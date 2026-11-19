import { API_ENDPOINTS } from "../config/constants.js";
import { apiFetch } from "./apiClient.js";
import {
  isGuestModeActive,
  getGuestScanHistory,
  saveGuestScan,
  DEMO_SCANS,
} from "./guestDemoData.js";

/**
 * Product & Food Scanner Service for CookVerse Frontend
 * Connects to the Express backend & Open Food Facts integration.
 */
export const productService = {
  /**
   * Look up product details by barcode
   */
  async getProductByBarcode(barcode) {
    if (!barcode) return { success: false, message: "Barcode is required" };
    const cleanBarcode = String(barcode).trim();

    // Check demo scan items first for instant guest/demo response
    const demoMatch = DEMO_SCANS.find((s) => s.barcode === cleanBarcode);

    try {
      const res = await apiFetch(
        `${API_ENDPOINTS.PRODUCT_BY_BARCODE}/${encodeURIComponent(cleanBarcode)}`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        },
        { retryColdStart: true }
      );

      const json = await res.json();
      if (!res.ok) {
        if (demoMatch) {
          return { success: true, data: demoMatch };
        }
        return {
          success: false,
          statusCode: res.status,
          message: json.message || `No product found for barcode ${cleanBarcode}`,
        };
      }

      return {
        success: true,
        data: json.data?.product || json.data,
      };
    } catch (err) {
      if (demoMatch) {
        return { success: true, data: demoMatch };
      }
      return {
        success: false,
        isNetworkError: true,
        message: err.message || "Failed to connect to product lookup service",
      };
    }
  },

  /**
   * Fetch authenticated user's scan history
   */
  async getScanHistory() {
    if (isGuestModeActive()) {
      return getGuestScanHistory();
    }

    try {
      const res = await apiFetch(
        API_ENDPOINTS.PRODUCT_HISTORY,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        },
        { retryColdStart: true }
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to load scan history");
      }

      return {
        success: true,
        history: json.data?.history || [],
        total: json.data?.total || 0,
      };
    } catch (err) {
      return {
        success: false,
        history: [],
        message: err.message,
      };
    }
  },

  /**
   * Record a scan into the user's persisted scan history
   */
  async saveProductToHistory(product) {
    if (!product || !product.barcode) return { success: false };

    if (isGuestModeActive()) {
      return saveGuestScan(product);
    }

    try {
      const res = await fetch(API_ENDPOINTS.PRODUCT_HISTORY, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ product }),
      });

      const json = await res.json();
      return {
        success: res.ok,
        data: json.data,
      };
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Delete a single item from scan history
   */
  async deleteScanHistoryItem(barcode) {
    if (!barcode) return { success: false };

    try {
      const res = await fetch(`${API_ENDPOINTS.PRODUCT_HISTORY}/${encodeURIComponent(barcode)}`, {
        method: "DELETE",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const json = await res.json();
      return {
        success: res.ok,
        message: json.message,
      };
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Clear all scan history for the current user
   */
  async clearScanHistory() {
    try {
      const res = await fetch(API_ENDPOINTS.PRODUCT_HISTORY, {
        method: "DELETE",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const json = await res.json();
      return { success: res.ok, message: json.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Toggle save/bookmark product
   */
  async toggleProductFavorite(product) {
    if (!product || !product.barcode) return { success: false };

    try {
      const res = await fetch(API_ENDPOINTS.PRODUCT_FAVORITES, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ product }),
      });

      const json = await res.json();
      return {
        success: res.ok,
        isSaved: json.data?.isSaved ?? false,
      };
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  /**
   * Analyze ingredient label text or image
   */
  async analyzeIngredientLabel({ text, imageBase64 }) {
    try {
      const res = await fetch(API_ENDPOINTS.PRODUCT_LABEL_ANALYSIS, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ text, imageBase64 }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to analyze ingredient label");
      }

      return {
        success: true,
        data: json.data,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message || "Label analysis request failed",
      };
    }
  },

  /**
   * Evaluates product deterministically against user's active nutrition profile
   */
  async assessProduct(product, customServingGrams = null, nutritionProfile = null) {
    try {
      const res = await apiFetch(API_ENDPOINTS.PRODUCT_ASSESS, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ product, customServingGrams, nutritionProfile }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to evaluate product nutrition");
      }

      return {
        success: true,
        assessment: json.data?.assessment,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * Extracts packaging label nutrition & ingredients from image via Gemini Vision
   */
  async extractPackagingLabel({ imageBase64, mimeType = "image/jpeg" }) {
    try {
      const res = await apiFetch(API_ENDPOINTS.PRODUCT_EXTRACT_LABEL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ imageBase64, mimeType }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to extract packaging label");
      }

      return {
        success: json.success,
        data: json.data,
        product: json.data?.product,
        message: json.message,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * Ask plain-language nutrition follow-up question via Gemini
   */
  async askProductNutrition({ product, userQuestion, healthGoals = [], chatHistory = [] }) {
    try {
      const res = await apiFetch(API_ENDPOINTS.PRODUCT_ASK_NUTRITION, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ product, userQuestion, healthGoals, chatHistory }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to generate nutrition answer");
      }

      return {
        success: true,
        answer: json.data?.answer,
        data: json.data,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * Retrieve user's nutrition profile, configured thresholds, and BMI assessment
   */
  async getNutritionProfile() {
    try {
      const res = await apiFetch(API_ENDPOINTS.NUTRITION_PROFILE, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to load nutrition profile");
      }

      return {
        success: true,
        data: json.data,
        profile: json.data?.nutritionProfile,
        bmiAssessment: json.data?.bmiAssessment,
        authoritativeStandards: json.data?.authoritativeStandards,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * Update user's nutrition profile and thresholds
   */
  async updateNutritionProfile(data) {
    try {
      const res = await apiFetch(API_ENDPOINTS.NUTRITION_PROFILE, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update nutrition profile");
      }

      return {
        success: true,
        data: json.data,
        profile: json.data?.nutritionProfile,
        bmiAssessment: json.data?.bmiAssessment,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * Reset user's screening thresholds to authoritative public-health defaults
   */
  async resetNutritionThresholds() {
    try {
      const res = await apiFetch(API_ENDPOINTS.NUTRITION_PROFILE_RESET, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to reset thresholds");
      }

      return {
        success: true,
        data: json.data,
        configuredThresholds: json.data?.configuredThresholds,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * Add an ingredient to user's exclusion list with automatic AI expansion of all derivatives
   */
  async addExcludedIngredient(ingredientName) {
    try {
      const res = await apiFetch(API_ENDPOINTS.NUTRITION_EXCLUSIONS, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ ingredientName }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to add ingredient exclusion");
      }

      return {
        success: true,
        data: json.data,
        rule: json.data?.rule,
        excludedIngredients: json.data?.excludedIngredients,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * Remove an ingredient from user's exclusion list
   */
  async removeExcludedIngredient(name) {
    try {
      const res = await apiFetch(
        `${API_ENDPOINTS.NUTRITION_EXCLUSIONS}/${encodeURIComponent(name)}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: { Accept: "application/json" },
        }
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to remove exclusion");
      }

      return {
        success: true,
        data: json.data,
        excludedIngredients: json.data?.excludedIngredients,
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
      };
    }
  },

  /**
   * AI preview of ingredient expansion
   */
  async expandIngredientExclusion(ingredient) {
    try {
      const res = await apiFetch(API_ENDPOINTS.AI_EXPAND_EXCLUSIONS, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ ingredient }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to expand ingredient via AI");
      }

      return {
        success: true,
        data: json.data,
        aliases: json.data?.aliases || [],
      };
    } catch (err) {
      return {
        success: false,
        message: err.message,
        aliases: [ingredient],
      };
    }
  },
};

export default productService;
