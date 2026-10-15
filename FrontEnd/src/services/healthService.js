import { API_BASE_URL, API_ENDPOINTS } from "../config/constants.js";

/**
 * Health check timeout in milliseconds (5 seconds)
 */
const HEALTH_TIMEOUT_MS = 5000;

/**
 * Checks backend server availability and readiness.
 *
 * Healthy criteria:
 * 1. Network request succeeds
 * 2. HTTP status code is 200
 * 3. JSON response matches expected contract (status === 'healthy' or 'ok')
 *
 * Returns { isHealthy: boolean, statusCode?: number, data?: object, error?: string }
 */
export async function checkBackendHealth(timeoutMs = HEALTH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const healthUrl = API_ENDPOINTS?.HEALTH || `${API_BASE_URL}/health`;

  try {
    const response = await fetch(healthUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        isHealthy: false,
        statusCode: response.status,
        error: `Server returned HTTP status ${response.status}`,
      };
    }

    const data = await response.json();

    const isHealthyStatus =
      data &&
      (data.status === "healthy" ||
        data.status === "ok" ||
        data.service === "CookVerse");

    if (!isHealthyStatus) {
      return {
        isHealthy: false,
        statusCode: response.status,
        error: "Backend reported degraded status",
        data,
      };
    }

    return {
      isHealthy: true,
      statusCode: response.status,
      data,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    let errorMessage = "Unable to connect to backend server";
    if (error.name === "AbortError") {
      errorMessage = "Health check timed out after 5 seconds";
    } else if (error.message) {
      errorMessage = error.message;
    }

    return {
      isHealthy: false,
      isTimeout: error.name === "AbortError",
      error: errorMessage,
    };
  }
}
