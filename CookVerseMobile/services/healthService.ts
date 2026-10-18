import { AppState, AppStateStatus } from "react-native";
import { API_ENDPOINTS, API_BASE_URL, FALLBACK_API_BASE_URL } from "../constants/api";

/**
 * Backend Availability State Machine
 */
export const BACKEND_STATUS = {
  IDLE: "idle",
  WARMING_UP: "warming_up",
  AVAILABLE: "available",
  TEMPORARILY_UNAVAILABLE: "temporarily_unavailable",
  UNAVAILABLE: "unavailable",
} as const;

export type BackendStatus = (typeof BACKEND_STATUS)[keyof typeof BACKEND_STATUS];

export interface BackendHealthState {
  status: BackendStatus;
  isHealthy: boolean;
  isWarmingUp: boolean;
  isUnavailable: boolean;
  consecutiveFailures: number;
  lastHealthyTimestamp: number | null;
  error?: string;
}

export interface HealthCheckResult {
  isHealthy: boolean;
  statusCode?: number;
  data?: any;
  error?: string;
  isTimeout?: boolean;
}

/**
 * Cold-start resilience tuning parameters
 * Render free web services take 30 to 60+ seconds to spin up from an idle state.
 */
const CONFIG = {
  PROBE_TIMEOUT_MS: 20000, // 20s per probe (gives Render time to respond without cancelling prematurely)
  MANUAL_RETRY_TIMEOUT_MS: 15000, // 15s when user explicitly taps "Try Again"
  MAX_COLD_START_WAIT_MS: 75000, // 75s total cold-start window before classifying as genuine outage
  MIN_FAILURES_FOR_OUTAGE: 4, // Must have at least 4 consecutive failed probes across the wait window
  INITIAL_BACKOFF_MS: 2500, // Initial wait between probe attempts
  MAX_BACKOFF_MS: 12000, // Maximum backoff interval
  BACKOFF_MULTIPLIER: 1.5, // Exponential scaling factor
};

// Singleton In-Memory State
let currentStatus: BackendStatus = BACKEND_STATUS.IDLE;
let consecutiveFailures = 0;
let warmupStartTime: number | null = null;
let lastHealthyTimestamp: number | null = null;
let inFlightProbePromise: Promise<HealthCheckResult> | null = null;
let activeBackoffTimer: any = null;
const listeners = new Set<(state: BackendHealthState) => void>();
const readinessWaiters: ((isReady: boolean) => void)[] = [];

/**
 * Notify all subscribed listeners when status changes
 */
function notifyListeners(details: { error?: string } = {}) {
  const payload: BackendHealthState = {
    status: currentStatus,
    isHealthy: currentStatus === BACKEND_STATUS.AVAILABLE,
    isWarmingUp:
      currentStatus === BACKEND_STATUS.WARMING_UP ||
      currentStatus === BACKEND_STATUS.TEMPORARILY_UNAVAILABLE,
    isUnavailable: currentStatus === BACKEND_STATUS.UNAVAILABLE,
    consecutiveFailures,
    lastHealthyTimestamp,
    ...details,
  };

  listeners.forEach((fn) => {
    try {
      fn(payload);
    } catch (err) {
      console.warn("[BackendHealth] Mobile listener error:", err);
    }
  });

  // If status is AVAILABLE, resolve all waiting operations
  if (currentStatus === BACKEND_STATUS.AVAILABLE) {
    while (readinessWaiters.length > 0) {
      const resolveWaiter = readinessWaiters.shift();
      if (resolveWaiter) {
        try {
          resolveWaiter(true);
        } catch {}
      }
    }
  }
}

/**
 * Subscribe to backend availability changes
 */
export function subscribeBackendStatus(
  callback: (state: BackendHealthState) => void
): () => void {
  if (typeof callback !== "function") return () => {};
  listeners.add(callback);

  // Emit current state immediately to the new subscriber
  callback({
    status: currentStatus,
    isHealthy: currentStatus === BACKEND_STATUS.AVAILABLE,
    isWarmingUp:
      currentStatus === BACKEND_STATUS.WARMING_UP ||
      currentStatus === BACKEND_STATUS.TEMPORARILY_UNAVAILABLE,
    isUnavailable: currentStatus === BACKEND_STATUS.UNAVAILABLE,
    consecutiveFailures,
    lastHealthyTimestamp,
  });

  return () => {
    listeners.delete(callback);
  };
}

/**
 * Get current backend status snapshot
 */
export function getBackendStatus(): BackendHealthState {
  return {
    status: currentStatus,
    isHealthy: currentStatus === BACKEND_STATUS.AVAILABLE,
    isWarmingUp:
      currentStatus === BACKEND_STATUS.WARMING_UP ||
      currentStatus === BACKEND_STATUS.TEMPORARILY_UNAVAILABLE,
    isUnavailable: currentStatus === BACKEND_STATUS.UNAVAILABLE,
    consecutiveFailures,
    lastHealthyTimestamp,
  };
}

/**
 * Low-level health check probe.
 * Deduplicates in-flight calls so multiple screens never spam the server.
 */
export async function checkBackendHealth(
  timeoutMs = CONFIG.PROBE_TIMEOUT_MS
): Promise<HealthCheckResult> {
  // If a check is already in-flight, reuse it
  if (inFlightProbePromise) {
    return inFlightProbePromise;
  }

  inFlightProbePromise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const primaryUrl = API_ENDPOINTS?.HEALTH || `${API_BASE_URL}/health`;

    try {
      let response: Response;

      try {
        response = await fetch(primaryUrl, {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
      } catch (err: any) {
        if (
          FALLBACK_API_BASE_URL &&
          API_BASE_URL !== FALLBACK_API_BASE_URL &&
          primaryUrl.includes(API_BASE_URL) &&
          err.name !== "AbortError"
        ) {
          const fallbackUrl = primaryUrl.replace(API_BASE_URL, FALLBACK_API_BASE_URL);
          response = await fetch(fallbackUrl, {
            method: "GET",
            headers: { Accept: "application/json" },
            signal: controller.signal,
          });
        } else {
          throw err;
        }
      }

      clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`Server returned HTTP status ${response.status}`);
      }

      const data = await response.json().catch(() => ({}));
      const isOk =
        data &&
        (data.status === "ok" ||
          data.status === "healthy" ||
          data.service === "CookVerse" ||
          data.success === true);

      if (!isOk) {
        throw new Error("Server returned non-healthy response");
      }

      // Mark success
      currentStatus = BACKEND_STATUS.AVAILABLE;
      consecutiveFailures = 0;
      lastHealthyTimestamp = Date.now();
      if (activeBackoffTimer) {
        clearTimeout(activeBackoffTimer);
        activeBackoffTimer = null;
      }

      notifyListeners();
      return { isHealthy: true, statusCode: response.status, data };
    } catch (error: any) {
      clearTimeout(timer);

      consecutiveFailures += 1;
      const isTimeout = error.name === "AbortError";
      const elapsed = warmupStartTime ? Date.now() - warmupStartTime : 0;

      // Distinguish cold starts from genuine sustained outages:
      // Only transition to UNAVAILABLE if BOTH threshold conditions are met:
      // 1. We have at least MIN_FAILURES_FOR_OUTAGE consecutive failed probes
      // 2. Total elapsed time exceeds MAX_COLD_START_WAIT_MS (75s)
      if (
        consecutiveFailures >= CONFIG.MIN_FAILURES_FOR_OUTAGE &&
        elapsed >= CONFIG.MAX_COLD_START_WAIT_MS
      ) {
        currentStatus = BACKEND_STATUS.UNAVAILABLE;
      } else {
        // Still warming up or transient failure
        currentStatus =
          elapsed < 35000
            ? BACKEND_STATUS.WARMING_UP
            : BACKEND_STATUS.TEMPORARILY_UNAVAILABLE;
      }

      notifyListeners({
        error: isTimeout ? "Server warming up (cold start probe timeout)" : error.message,
      });

      return {
        isHealthy: false,
        isTimeout,
        error: error.message || "Failed to reach backend",
      };
    } finally {
      inFlightProbePromise = null;
    }
  })();

  return inFlightProbePromise;
}

/**
 * Schedule next background probe with exponential backoff and randomized jitter
 */
function scheduleNextProbe() {
  if (activeBackoffTimer) return;
  if (currentStatus === BACKEND_STATUS.AVAILABLE) return;

  // Calculate exponential backoff interval with +/- 20% jitter
  const backoff = Math.min(
    CONFIG.INITIAL_BACKOFF_MS *
      Math.pow(CONFIG.BACKOFF_MULTIPLIER, Math.max(0, consecutiveFailures - 1)),
    CONFIG.MAX_BACKOFF_MS
  );
  const jitter = (Math.random() * 0.4 - 0.2) * backoff;
  const delay = Math.max(1500, Math.round(backoff + jitter));

  activeBackoffTimer = setTimeout(async () => {
    activeBackoffTimer = null;
    if (currentStatus === BACKEND_STATUS.AVAILABLE) return;

    const result = await checkBackendHealth();
    if (!result.isHealthy && currentStatus !== BACKEND_STATUS.UNAVAILABLE) {
      scheduleNextProbe();
    }
  }, delay);
}

/**
 * Initiates the non-blocking background server warm-up.
 * Safe to call multiple times; idempotently starts warm-up as early as possible.
 */
export function startBackendWarmup() {
  if (currentStatus === BACKEND_STATUS.AVAILABLE) {
    return;
  }

  if (!warmupStartTime) {
    warmupStartTime = Date.now();
  }

  if (currentStatus === BACKEND_STATUS.IDLE) {
    currentStatus = BACKEND_STATUS.WARMING_UP;
    notifyListeners();
  }

  // Trigger initial probe immediately
  checkBackendHealth().then((result) => {
    if (!result.isHealthy && currentStatus !== BACKEND_STATUS.UNAVAILABLE) {
      scheduleNextProbe();
    }
  });
}

/**
 * Bounded readiness wait.
 * If backend is already AVAILABLE, resolves immediately with true.
 * If warming up, returns a promise that resolves true when backend becomes AVAILABLE,
 * or resolves false if maxWaitMs expires.
 *
 * @param maxWaitMs - Max milliseconds to wait for readiness (defaults to 45000ms)
 */
export function waitForBackendReady(maxWaitMs = 45000): Promise<boolean> {
  if (currentStatus === BACKEND_STATUS.AVAILABLE) {
    return Promise.resolve(true);
  }

  // Ensure warm-up is running
  startBackendWarmup();

  return new Promise((resolve) => {
    let timer: any = null;

    const handleReady = (isReady: boolean) => {
      if (timer) clearTimeout(timer);
      resolve(isReady);
    };

    timer = setTimeout(() => {
      const idx = readinessWaiters.indexOf(handleReady);
      if (idx !== -1) readinessWaiters.splice(idx, 1);
      resolve(currentStatus === BACKEND_STATUS.AVAILABLE);
    }, maxWaitMs);

    readinessWaiters.push(handleReady);
  });
}

/**
 * User-triggered manual retry from the "Our Kitchen is Taking a Break" modal.
 * Resets failure metrics and immediately runs an active health probe.
 */
export async function triggerBackendRetry(): Promise<{ isHealthy: boolean; error?: string }> {
  if (activeBackoffTimer) {
    clearTimeout(activeBackoffTimer);
    activeBackoffTimer = null;
  }

  warmupStartTime = Date.now();
  currentStatus = BACKEND_STATUS.WARMING_UP;
  notifyListeners();

  const res = await checkBackendHealth(CONFIG.MANUAL_RETRY_TIMEOUT_MS);

  if (res.isHealthy) {
    return { isHealthy: true };
  }

  // If still not healthy, schedule continuation in background
  scheduleNextProbe();
  return {
    isHealthy: false,
    error: "Still having trouble reaching our kitchen. Please try again.",
  };
}

// ─────────────────────────────────────────────────────────────
// AppState Lifecycle Listener (Foreground / Background)
// ─────────────────────────────────────────────────────────────
let lastAppState: AppStateStatus = AppState.currentState;

AppState.addEventListener("change", (nextAppState: AppStateStatus) => {
  if (
    lastAppState.match(/inactive|background/) &&
    nextAppState === "active"
  ) {
    // Returned to foreground: if not healthy or last check was > 5 mins ago, check health
    const isStale = lastHealthyTimestamp
      ? Date.now() - lastHealthyTimestamp > 5 * 60 * 1000
      : true;

    if (currentStatus !== BACKEND_STATUS.AVAILABLE || isStale) {
      startBackendWarmup();
    }
  } else if (nextAppState.match(/inactive|background/)) {
    // App moved to background: pause active backoff timers to preserve battery
    if (activeBackoffTimer) {
      clearTimeout(activeBackoffTimer);
      activeBackoffTimer = null;
    }
  }

  lastAppState = nextAppState;
});

// Auto-start warm-up immediately on module evaluation
startBackendWarmup();

export default {
  checkBackendHealth,
  startBackendWarmup,
  waitForBackendReady,
  triggerBackendRetry,
  subscribeBackendStatus,
  getBackendStatus,
};
