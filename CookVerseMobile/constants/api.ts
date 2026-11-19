/**
 * CookVerse Mobile API Configuration
 * 
 * Default is set to the live Render backend server so your app works seamlessly
 * on physical phones, Expo Go, and emulators anywhere in the world.
 */

import { Platform } from "react-native";

export const BACKEND_SERVERS = {
  // Local development server (default for Expo Web and local development)
  LOCAL: "http://localhost:8000/api",
  // Android emulator loopback alias to host machine
  ANDROID_EMULATOR: "http://10.0.2.2:8000/api",
  // Local network IP (for physical phones on same Wi-Fi)
  LAN: "http://192.168.168.76:8000/api",
  // Live Render production server (remote fallback)
  RENDER: "https://cookverse-axix.onrender.com/api",
};

// Optimal API URL:
const isDev = typeof __DEV__ !== "undefined" && __DEV__;
export const API_BASE_URL = isDev ? BACKEND_SERVERS.LOCAL : BACKEND_SERVERS.RENDER;
export const FALLBACK_API_BASE_URL = isDev ? BACKEND_SERVERS.RENDER : BACKEND_SERVERS.LOCAL;

export const API_ENDPOINTS = {
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  GOOGLE_AUTH: `${API_BASE_URL}/auth/google`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  ME: `${API_BASE_URL}/auth/me`,
  HEALTH: `${API_BASE_URL}/health`,
  FORGOT_PASSWORD: `${API_BASE_URL}/auth/forgot-password`,
  RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password`,
  PROFILE: `${API_BASE_URL}/auth/profile`,
  PREFERENCES: `${API_BASE_URL}/auth/preferences`,
  CHANGE_PASSWORD: `${API_BASE_URL}/auth/change-password`,
  DELETE_ACCOUNT: `${API_BASE_URL}/auth/account`,
  EXPORT_DATA: `${API_BASE_URL}/auth/export-data`,
  SYNC: `${API_BASE_URL}/user/sync`,
  SHOPPING_LIST: `${API_BASE_URL}/user/shopping-list`,
  SAVED_RECIPES: `${API_BASE_URL}/user/saved-recipes`,
  CUSTOM_RECIPES: `${API_BASE_URL}/user/custom-recipes`,
  MEAL_PLAN: `${API_BASE_URL}/user/meal-plan`,
  RECIPES: `${API_BASE_URL}/recipes`,
  RECIPE_SEARCH: `${API_BASE_URL}/recipes/search`,
  RECIPE_CATEGORIES: `${API_BASE_URL}/recipes/categories`,
  RECIPE_CUISINES: `${API_BASE_URL}/recipes/cuisines`,
  RECIPE_RANDOM: `${API_BASE_URL}/recipes/random`,
  PRODUCT_BY_BARCODE: `${API_BASE_URL}/products/barcode`,
  SCANNER_BY_BARCODE: `${API_BASE_URL}/scanner/barcode`,
  PRODUCT_HISTORY: `${API_BASE_URL}/products/history`,
  PRODUCT_FAVORITES: `${API_BASE_URL}/products/favorites`,
  PRODUCT_LABEL_ANALYSIS: `${API_BASE_URL}/products/label-analysis`,
  SUPPORT: `${API_BASE_URL}/support/contact`,
  RECIPE_GENERATE: `${API_BASE_URL}/recipes/generate`,
  RECIPES_GENERATED: `${API_BASE_URL}/recipes/generated`,
  AI_GENERATE_RECIPE: `${API_BASE_URL}/ai/generate-recipe`,
  AI_SAVE_RECIPE: `${API_BASE_URL}/ai/save-recipe`,
  NUTRITION_PROFILE: `${API_BASE_URL}/user/nutrition-profile`,
  NUTRITION_PROFILE_RESET: `${API_BASE_URL}/user/nutrition-profile/reset-defaults`,
  NUTRITION_EXCLUSIONS: `${API_BASE_URL}/user/nutrition-profile/exclusions`,
  AI_EXPAND_EXCLUSIONS: `${API_BASE_URL}/ai/expand-exclusions`,
  AI_ESTIMATE_NUTRITION: `${API_BASE_URL}/ai/estimate-nutrition`,
  FOOD_LOG: `${API_BASE_URL}/food-log`,
  PRODUCT_ASSESS: `${API_BASE_URL}/products/assess`,
  PRODUCT_EXTRACT_LABEL: `${API_BASE_URL}/products/extract-label`,
  PRODUCT_ASK_NUTRITION: `${API_BASE_URL}/products/ask-nutrition`,
};

export default {
  API_BASE_URL,
  FALLBACK_API_BASE_URL,
  API_ENDPOINTS,
  BACKEND_SERVERS,
};
