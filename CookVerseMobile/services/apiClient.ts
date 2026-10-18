import { API_BASE_URL, FALLBACK_API_BASE_URL } from "../constants/api";
import { waitForBackendReady, getBackendStatus, BACKEND_STATUS } from "./healthService";

export interface ApiClientConfig {
  waitForReady?: boolean;
  maxWaitMs?: number;
  retryColdStart?: boolean;
}

/**
 * Resilient API client for CookVerse Mobile
 *
 * 1. Bounded readiness wait for waking Render instances without latency when server is healthy
 * 2. Safe idempotent retry on cold-start connection errors (GET requests only)
 * 3. Never retries permanent client errors (400, 401, 403, 404, 422)
 * 4. Never repeats non-idempotent operations (POST, PUT, DELETE) if dispatched
 * 5. Uses fallback URL if configured
 */
export async function apiFetch(
  endpoint: string,
  options: RequestInit = {},
  clientConfig: ApiClientConfig = {}
): Promise<Response> {
  const {
    waitForReady = false,
    maxWaitMs = 25000,
    retryColdStart = true,
  } = clientConfig;

  const method = (options.method || "GET").toUpperCase();
  const isSafeMethod = method === "GET" || method === "HEAD";

  // If caller requested readiness wait, or if this is a safe GET while backend is warming up
  const status = getBackendStatus().status;
  if (
    waitForReady ||
    (isSafeMethod &&
      (status === BACKEND_STATUS.WARMING_UP ||
        status === BACKEND_STATUS.TEMPORARILY_UNAVAILABLE))
  ) {
    try {
      await waitForBackendReady(maxWaitMs);
    } catch {
      // Continue attempt even if wait timed out
    }
  }

  const executeFetch = async (targetUrl: string): Promise<Response> => {
    try {
      return await fetch(targetUrl, options);
    } catch (err: any) {
      if (
        FALLBACK_API_BASE_URL &&
        API_BASE_URL !== FALLBACK_API_BASE_URL &&
        targetUrl.includes(API_BASE_URL)
      ) {
        const fallbackUrl = targetUrl.replace(API_BASE_URL, FALLBACK_API_BASE_URL);
        return await fetch(fallbackUrl, options);
      }
      throw err;
    }
  };

  try {
    const response = await executeFetch(endpoint);

    // If safe GET request returned transient server cold-start error (502, 503, 504)
    if (
      isSafeMethod &&
      retryColdStart &&
      [502, 503, 504].includes(response.status)
    ) {
      const isReady = await waitForBackendReady(15000);
      if (isReady) {
        return await executeFetch(endpoint);
      }
    }

    return response;
  } catch (error: any) {
    // If safe GET request encountered connection refused or network drop during wake-up
    const isNetworkError =
      error.name === "TypeError" ||
      (error.message &&
        (error.message.includes("fetch") ||
          error.message.includes("network") ||
          error.message.includes("failed")));

    if (isSafeMethod && retryColdStart && isNetworkError) {
      const isReady = await waitForBackendReady(20000);
      if (isReady) {
        return await executeFetch(endpoint);
      }
    }

    throw error;
  }
}

export default apiFetch;
