/**
 * CookVerse Frontend API & Environment Configuration
 * 
 * Seamlessly switches between Local Development and Render Production.
 * - During "npm run dev": Defaults to Local Backend (http://localhost:8000/api)
 * - During "npm run build": Automatically switches to Render (https://cookverse-axix.onrender.com/api)
 * - You can also explicitly override this anytime in .env using VITE_API_URL
 */

// Active API Base URL from environment variables
// - In local development: loaded from .env (e.g. VITE_API_URL=http://localhost:8000/api)
// - On Vercel / Production: loaded from Vercel project environment variables
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.VITE_BACKEND_URL ? `${import.meta.env.VITE_BACKEND_URL}/api` : "") ||
  "";

export const IS_PRODUCTION_API = !API_BASE_URL.includes("localhost");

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
  IS_PRODUCTION_API,
};
