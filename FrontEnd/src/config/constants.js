/**
 * CookVerse Frontend API & Environment Configuration
 * 
 * Seamlessly switches between Local Development and Render Production.
 * - During "npm run dev": Defaults to Local Backend (http://localhost:8000/api)
 * - During "npm run build": Automatically switches to Render (https://cookverse-axix.onrender.com/api)
 * - You can also explicitly override this anytime in .env using VITE_API_URL
 */

// Available Backend Environments
export const BACKEND_SERVERS = {
  LOCAL: "http://localhost:8000/api",
  RENDER: "https://cookverse-axix.onrender.com/api",
};

// Determine active API Base URL:
// 1. Explicit .env variable (VITE_API_URL or VITE_BACKEND_URL)
// 2. Production build -> Render URL
// 3. Local dev -> Local 8000 URL
const customEnvUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.VITE_BACKEND_URL ? `${import.meta.env.VITE_BACKEND_URL}/api` : null);

export const API_BASE_URL =
  customEnvUrl ||
  (import.meta.env.PROD ? BACKEND_SERVERS.RENDER : BACKEND_SERVERS.LOCAL);

export const IS_PRODUCTION_API = API_BASE_URL.includes("onrender.com");

// Specific API Endpoints
export const API_ENDPOINTS = {
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  ME: `${API_BASE_URL}/auth/me`,
  HEALTH: `${API_BASE_URL}/health`,
};

export default {
  API_BASE_URL,
  API_ENDPOINTS,
  BACKEND_SERVERS,
  IS_PRODUCTION_API,
};
