import { waitForBackendReady, getBackendStatus, BACKEND_STATUS } from "./healthService";

/**
 * Resilient API client for CookVerse frontend
 *
 * Capabilities:
 * 1. Bounded readiness wait for waking Render instances without adding latency when server is healthy
 * 2. Safe idempotent retry on cold-start connection errors (GET requests only)
 * 3. Never retries permanent client errors (400, 401, 403, 404, 422)
 * 4. Never repeats non-idempotent operations (POST, PUT, DELETE) if dispatched
 * 5. Respects credentials and CORS
 */
export async function apiFetch(url, options = {}, clientConfig = {}) {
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

  try {
    const response = await fetch(url, options);

    // If safe GET request returned transient server cold-start error (502, 503, 504)
    if (
      isSafeMethod &&
      retryColdStart &&
      [502, 503, 504].includes(response.status)
    ) {
      // Backend may be in the middle of handing over traffic, wait briefly and retry once
      const isReady = await waitForBackendReady(15000);
      if (isReady) {
        return await fetch(url, options);
      }
    }

    return response;
  } catch (error) {
    // If safe GET request encountered connection refused or network drop during wake-up
    const isNetworkError =
      error.name === "TypeError" &&
      (error.message.includes("fetch") || error.message.includes("network"));

    if (isSafeMethod && retryColdStart && isNetworkError) {
      const isReady = await waitForBackendReady(20000);
      if (isReady) {
        return await fetch(url, options);
      }
    }

    throw error;
  }
}

export default apiFetch;
