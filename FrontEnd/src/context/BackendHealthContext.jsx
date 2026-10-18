import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  BACKEND_STATUS,
  subscribeBackendStatus,
  triggerBackendRetry,
  waitForBackendReady,
  startBackendWarmup,
} from "../services/healthService";

const BackendHealthContext = createContext(null);

export function BackendHealthProvider({ children }) {
  const [backendState, setBackendState] = useState(() => ({
    status: BACKEND_STATUS.IDLE,
    isHealthy: false,
    isWarmingUp: true,
    isUnavailable: false,
    consecutiveFailures: 0,
  }));

  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState(null);

  // Subscribe to backend status updates from the availability manager
  useEffect(() => {
    // Proactively start warm-up as early as possible
    startBackendWarmup();

    const unsubscribe = subscribeBackendStatus((state) => {
      setBackendState(state);
      if (state.isHealthy) {
        setRetryError(null);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Lock body scroll and trap keyboard ONLY when the backend is genuinely unavailable (modal open)
  useEffect(() => {
    if (backendState.isUnavailable) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
        }
      };

      window.addEventListener("keydown", handleKeyDown, true);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", handleKeyDown, true);
      };
    }
  }, [backendState.isUnavailable]);

  // User-triggered manual retry from the "Our Kitchen is Taking a Break" modal
  const retry = useCallback(async () => {
    if (isRetrying) return;
    setIsRetrying(true);
    setRetryError(null);

    try {
      const result = await triggerBackendRetry();
      if (result.isHealthy) {
        setRetryError(null);
      } else {
        setRetryError(result.error || "Still having trouble reaching our kitchen. Please try again.");
      }
    } catch {
      setRetryError("Still having trouble reaching our kitchen. Please try again.");
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying]);

  const value = {
    status: backendState.status,
    isHealthy: backendState.isHealthy,
    isWarmingUp: backendState.isWarmingUp,
    isUnavailable: backendState.isUnavailable,
    consecutiveFailures: backendState.consecutiveFailures,
    isRetrying,
    retryError,
    retry,
    waitForReady: waitForBackendReady,
  };

  return (
    <BackendHealthContext.Provider value={value}>
      {children}
    </BackendHealthContext.Provider>
  );
}

export function useBackendHealth() {
  const context = useContext(BackendHealthContext);
  if (!context) {
    throw new Error("useBackendHealth must be used within a BackendHealthProvider");
  }
  return context;
}

export default BackendHealthContext;
