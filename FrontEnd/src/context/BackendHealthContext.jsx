import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { checkBackendHealth } from "../services/healthService";

const BackendHealthContext = createContext(null);

export function BackendHealthProvider({ children }) {
  // null = initial check in progress; true = healthy; false = offline/degraded
  const [isHealthy, setIsHealthy] = useState(null);
  const [isInitialCheckDone, setIsInitialCheckDone] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState(null);

  // Initial automatic startup check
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

  // Lock body scroll and trap keyboard when offline
  useEffect(() => {
    if (isInitialCheckDone && isHealthy === false) {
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
  }, [isInitialCheckDone, isHealthy]);

  // User-triggered manual retry from the blocking popup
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
}

export function useBackendHealth() {
  const context = useContext(BackendHealthContext);
  if (!context) {
    throw new Error("useBackendHealth must be used within a BackendHealthProvider");
  }
  return context;
}

export default BackendHealthContext;
