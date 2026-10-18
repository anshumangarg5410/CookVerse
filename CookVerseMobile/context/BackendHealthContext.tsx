import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  BACKEND_STATUS,
  BackendStatus,
  BackendHealthState,
  subscribeBackendStatus,
  triggerBackendRetry,
  waitForBackendReady,
  startBackendWarmup,
} from "../services/healthService";

interface BackendHealthContextType {
  status: BackendStatus;
  isHealthy: boolean;
  isWarmingUp: boolean;
  isUnavailable: boolean;
  consecutiveFailures: number;
  isRetrying: boolean;
  retryError: string | null;
  retry: () => Promise<void>;
  waitForReady: (maxWaitMs?: number) => Promise<boolean>;
}

const BackendHealthContext = createContext<BackendHealthContextType | undefined>(undefined);

export const BackendHealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [backendState, setBackendState] = useState<BackendHealthState>(() => ({
    status: BACKEND_STATUS.IDLE,
    isHealthy: false,
    isWarmingUp: true,
    isUnavailable: false,
    consecutiveFailures: 0,
    lastHealthyTimestamp: null,
  }));

  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  useEffect(() => {
    // Proactively start warm-up on mount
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

  return (
    <BackendHealthContext.Provider
      value={{
        status: backendState.status,
        isHealthy: backendState.isHealthy,
        isWarmingUp: backendState.isWarmingUp,
        isUnavailable: backendState.isUnavailable,
        consecutiveFailures: backendState.consecutiveFailures,
        isRetrying,
        retryError,
        retry,
        waitForReady: waitForBackendReady,
      }}
    >
      {children}
    </BackendHealthContext.Provider>
  );
};

export const useBackendHealth = (): BackendHealthContextType => {
  const context = useContext(BackendHealthContext);
  if (!context) {
    throw new Error("useBackendHealth must be used within a BackendHealthProvider");
  }
  return context;
};

export default BackendHealthContext;
