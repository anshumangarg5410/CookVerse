import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { checkBackendHealth } from "../services/healthService";

interface BackendHealthContextType {
  isHealthy: boolean | null;
  isInitialCheckDone: boolean;
  isRetrying: boolean;
  retryError: string | null;
  retry: () => Promise<void>;
}

const BackendHealthContext = createContext<BackendHealthContextType | undefined>(undefined);

export const BackendHealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // null = initial check in progress; true = healthy; false = offline/unreachable
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);
  const [isInitialCheckDone, setIsInitialCheckDone] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  // Check health immediately on app launch
  useEffect(() => {
    let isCancelled = false;

    checkBackendHealth(5000)
      .then((result) => {
        if (isCancelled) return;
        setIsHealthy(result.isHealthy);
        if (result.isHealthy) {
          setRetryError(null);
        }
        setIsInitialCheckDone(true);
      })
      .catch(() => {
        if (isCancelled) return;
        setIsHealthy(false);
        setIsInitialCheckDone(true);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const retry = useCallback(async () => {
    if (isRetrying) return;
    setIsRetrying(true);
    setRetryError(null);

    try {
      const result = await checkBackendHealth(5000);
      if (result.isHealthy) {
        setIsHealthy(true);
        setRetryError(null);
      } else {
        setIsHealthy(false);
        setRetryError("Still having trouble reaching our kitchen. Please try again.");
      }
    } catch {
      setIsHealthy(false);
      setRetryError("Still having trouble reaching our kitchen. Please try again.");
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying]);

  return (
    <BackendHealthContext.Provider
      value={{
        isHealthy,
        isInitialCheckDone,
        isRetrying,
        retryError,
        retry,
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
