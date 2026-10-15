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
  // Local network IP (for physical phones on same Wi-Fi)
  LAN: "http://192.168.168.76:8000/api",
  // Live Render production server (remote fallback)
  RENDER: "https://cookverse-axix.onrender.com/api",
};

// Optimal API URL:
// - On Web (browser at localhost:8081): use LOCAL (http://localhost:8000/api) to avoid cross-origin blocks
// - On Native (Expo Go / Emulator): use LOCAL with automatic RENDER fallback
export const API_BASE_URL = BACKEND_SERVERS.LOCAL;
export const FALLBACK_API_BASE_URL = BACKEND_SERVERS.RENDER;

export const API_ENDPOINTS = {
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGIN: `${API_BASE_URL}/auth/login`,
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
};

export default {
  API_BASE_URL,
  FALLBACK_API_BASE_URL,
  API_ENDPOINTS,
  BACKEND_SERVERS,
};
