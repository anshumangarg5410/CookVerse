import { API_ENDPOINTS, API_BASE_URL, FALLBACK_API_BASE_URL } from "../constants/api";

const HEALTH_TIMEOUT_MS = 5000;

export interface HealthCheckResult {
  isHealthy: boolean;
  statusCode?: number;
  data?: any;
  error?: string;
  isTimeout?: boolean;
}

/**
 * Checks backend server availability and readiness on app launch.
 */
export async function checkBackendHealth(timeoutMs = HEALTH_TIMEOUT_MS): Promise<HealthCheckResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const healthUrl = API_ENDPOINTS?.HEALTH || `${API_BASE_URL}/health`;

  try {
    let response: Response;
    try {
      response = await fetch(healthUrl, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });
    } catch (err: any) {
      if (
        FALLBACK_API_BASE_URL &&
        API_BASE_URL !== FALLBACK_API_BASE_URL &&
        healthUrl.includes(API_BASE_URL)
      ) {
        const fallbackUrl = healthUrl.replace(API_BASE_URL, FALLBACK_API_BASE_URL);
        response = await fetch(fallbackUrl, {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
      } else {
        throw err;
      }
    }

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
  } catch (error: any) {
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

export default {
  checkBackendHealth,
};
