/**
 * CookVerse Mobile API Configuration
 * 
 * Default is set to the live Render backend server so your app works seamlessly
 * on physical phones, Expo Go, and emulators anywhere in the world.
 */

export const BACKEND_SERVERS = {
  // Live Render production server (works everywhere on mobile)
  RENDER: "https://cookverse-axix.onrender.com/api",

  // Local development server (Note: on a physical phone, replace 'localhost' with your Mac's LAN IP, e.g. http://192.168.1.X:8000/api)
  LOCAL: "http://localhost:8000/api",
};

// Active API Base URL for Mobile App
export const API_BASE_URL = BACKEND_SERVERS.RENDER;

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
  API_ENDPOINTS,
  BACKEND_SERVERS,
};
