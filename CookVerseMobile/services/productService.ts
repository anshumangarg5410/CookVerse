import { ScannedProduct } from "../types";
import { API_ENDPOINTS, API_BASE_URL, FALLBACK_API_BASE_URL } from "../constants/api";
import { authService } from "./authService";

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

  try {
    return await fetch(endpoint, finalOptions);
  } catch (err) {
    if (FALLBACK_API_BASE_URL && API_BASE_URL !== FALLBACK_API_BASE_URL && endpoint.includes(API_BASE_URL)) {
      const fallbackUrl = endpoint.replace(API_BASE_URL, FALLBACK_API_BASE_URL);
      return await fetch(fallbackUrl, finalOptions);
    }
    throw err;
  }
}

export const productService = {
  /**
   * Look up a product by barcode through the CookVerse backend (Open Food Facts integration)
   */
  async getProductByBarcode(barcode: string): Promise<ScannedProduct | null> {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return null;

    try {
      const url = `${API_ENDPOINTS.PRODUCT_BY_BARCODE}/${encodeURIComponent(cleanBarcode)}`;
      const res = await authenticatedMobileFetch(url, { method: "GET" });

      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.product) {
          return json.data.product as ScannedProduct;
        }
      }

      if (res.status === 404) {
        return null;
      }
    } catch (err) {
      console.warn(`[productService] Lookup for ${cleanBarcode} failed:`, err);
    }

    return null;
  },

  /**
   * Record scanned product in scan history
   */
  async saveProductToHistory(product: ScannedProduct): Promise<boolean> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.PRODUCT_HISTORY, {
        method: "POST",
        body: JSON.stringify({ product }),
      });
      return res.ok;
    } catch (err) {
      console.warn("[productService] Failed to record scan history:", err);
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
};
