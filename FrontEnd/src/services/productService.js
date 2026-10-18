import { API_ENDPOINTS } from "../config/constants.js";
import { apiFetch } from "./apiClient.js";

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
};

export default productService;
