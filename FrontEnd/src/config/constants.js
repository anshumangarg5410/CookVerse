/**
 * CookVerse Frontend API & Environment Configuration
 * 
 * Configured cleanly via environment variables:
 * - Local development: loaded from .env (VITE_API_URL=http://localhost:8000/api)
 * - Vercel / Production: loaded from Vercel Environment Variables (VITE_API_URL)
 */

// Active API Base URL from environment variables
// - In local development: loaded from .env (e.g. VITE_API_URL=http://localhost:8000/api)
// - On Vercel / Production: loaded from Vercel project environment variables
const metaEnv = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};
const nodeEnv = typeof globalThis !== "undefined" && globalThis.process && globalThis.process.env ? globalThis.process.env : {};
const devDefault = (metaEnv.DEV || nodeEnv.NODE_ENV === "development") ? "http://localhost:8000/api" : "";

const rawUrl = (
  metaEnv.VITE_API_URL ||
  metaEnv.VITE_BACKEND_URL ||
  nodeEnv.VITE_API_URL ||
  nodeEnv.VITE_BACKEND_URL ||
  devDefault
).trim().replace(/\/+$/, "");

export const API_BASE_URL = rawUrl
  ? (rawUrl.endsWith("/api") ? rawUrl : `${rawUrl}/api`)
  : "";

export const BACKEND_ROOT_URL = API_BASE_URL.replace(/\/api$/, "");

export const IS_PRODUCTION_API = !API_BASE_URL.includes("localhost");

// Specific API Endpoints
export const API_ENDPOINTS = {
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  ME: `${API_BASE_URL}/auth/me`,
  HEALTH: `${API_BASE_URL}/health`,
  PING: `${API_BASE_URL}/ping`,
  SYNC: `${API_BASE_URL}/user/sync`,
  SHOPPING_LIST: `${API_BASE_URL}/user/shopping-list`,
  SAVED_RECIPES: `${API_BASE_URL}/user/saved-recipes`,
  CUSTOM_RECIPES: `${API_BASE_URL}/user/custom-recipes`,
  MEAL_PLAN: `${API_BASE_URL}/user/meal-plan`,
  PRODUCTS: `${API_BASE_URL}/products`,
  SCANNER_BARCODE: `${API_BASE_URL}/scanner/barcode`,
  PRODUCT_BY_BARCODE: `${API_BASE_URL}/scanner/barcode`,
  PRODUCT_HISTORY: `${API_BASE_URL}/products/history`,
  PRODUCT_FAVORITES: `${API_BASE_URL}/products/favorites`,
  PRODUCT_LABEL_ANALYSIS: `${API_BASE_URL}/products/label-analysis`,
  FOOD_LOG: `${API_BASE_URL}/food-log`,
  PRODUCT_ASSESS: `${API_BASE_URL}/products/assess`,
  PRODUCT_EXTRACT_LABEL: `${API_BASE_URL}/products/extract-label`,
  PRODUCT_ASK_NUTRITION: `${API_BASE_URL}/products/ask-nutrition`,
  NUTRITION_PROFILE: `${API_BASE_URL}/user/nutrition-profile`,
  NUTRITION_PROFILE_RESET: `${API_BASE_URL}/user/nutrition-profile/reset-defaults`,
  NUTRITION_EXCLUSIONS: `${API_BASE_URL}/user/nutrition-profile/exclusions`,
  AI_EXPAND_EXCLUSIONS: `${API_BASE_URL}/ai/expand-exclusions`,
  NEWSLETTER_SUBSCRIBE: `${API_BASE_URL}/newsletter/subscribe`,
  GENERATED_RECIPES: `${API_BASE_URL}/recipes/generated`,
  GENERATE_RECIPES: `${API_BASE_URL}/recipes/generate`,
  AI_GENERATE_RECIPE: `${API_BASE_URL}/ai/generate-recipe`,
  AI_SAVE_RECIPE: `${API_BASE_URL}/ai/save-recipe`,
  AI_ESTIMATE_NUTRITION: `${API_BASE_URL}/ai/estimate-nutrition`,
  COLLECTIONS: `${API_BASE_URL}/user/collections`,
  IMPORT_RECIPE: `${API_BASE_URL}/user/recipes/import`,
  SUPPORT: `${API_BASE_URL}/support/contact`,
};

export default {
  API_BASE_URL,
  API_ENDPOINTS,
  IS_PRODUCTION_API,
};
