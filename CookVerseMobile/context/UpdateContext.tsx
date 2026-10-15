import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { AppState, AppStateStatus, Platform } from "react-native";
import * as Updates from "expo-updates";

export type UpdateStatus = "idle" | "checking" | "available" | "downloading" | "ready" | "applying" | "error";

interface UpdateContextType {
  updateStatus: UpdateStatus;
  isUpdateAvailable: boolean;
  isChecking: boolean;
  isDownloading: boolean;
  isNotificationVisible: boolean;
  isDownloaded: boolean;
  lastCheckedTime: Date | null;
  updateError: string | null;
  checkForUpdates: (manual?: boolean) => Promise<{ available: boolean; message: string }>;
  applyUpdateNow: () => Promise<void>;
  dismissUpdateLater: () => void;
  setIsNotificationVisible: (visible: boolean) => void;
}

const UpdateContext = createContext<UpdateContextType | undefined>(undefined);

// Dismiss cooldown: 4 hours (so "Later" doesn't repeatedly interrupt during the active session)
const DISMISS_COOLDOWN_MS = 4 * 60 * 60 * 1000;
// Background check throttle: at most once every 30 minutes when returning to foreground
const FOREGROUND_CHECK_THROTTLE_MS = 30 * 60 * 1000;

export const UpdateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>("idle");
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<Date | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const dismissedUntilRef = useRef<number>(0);
  const lastCheckTimestampRef = useRef<number>(0);

  /**
   * Check for updates on EAS Update Server
   */
  const checkForUpdates = useCallback(
    async (manual: boolean = false): Promise<{ available: boolean; message: string }> => {
      // In local dev, on web, or in Expo Go, expo-updates is disabled
      if (!Updates.isEnabled) {
        const devMsg = __DEV__
          ? "OTA updates are disabled in local development mode."
          : Platform.OS === "web"
          ? "Web platform uses browser reloading."
          : "Updates are active in standalone production builds.";
        if (manual) {
          return { available: false, message: devMsg };
        }
        return { available: false, message: "" };
      }

      // Avoid overlapping checks
      if (isChecking || isDownloading) {
        return { available: isUpdateAvailable, message: "Update check already in progress." };
      }

      try {
        setIsChecking(true);
        setUpdateStatus("checking");
        setUpdateError(null);
        lastCheckTimestampRef.current = Date.now();
        setLastCheckedTime(new Date());

        const checkResult = await Updates.checkForUpdateAsync();

        if (checkResult.isAvailable) {
          setIsUpdateAvailable(true);
          setUpdateStatus("available");

          const isSilenced = Date.now() < dismissedUntilRef.current;
          if (manual || !isSilenced) {
            setIsNotificationVisible(true);
          }
          return { available: true, message: "A new version of CookVerse is available." };
        } else {
          setIsUpdateAvailable(false);
          setUpdateStatus("idle");
          return { available: false, message: "CookVerse is up to date." };
        }
      } catch (err: any) {
        const errorMsg = err?.message || "Failed to check for updates.";
        console.warn("[CookVerse Updates] Check failed:", errorMsg);
        // Only set visual error if user explicitly pressed manual check in Settings
        if (manual) {
          setUpdateError(errorMsg);
        }
        setUpdateStatus("error");
        return { available: false, message: errorMsg };
      } finally {
        setIsChecking(false);
      }
    },
    [isChecking, isDownloading, isUpdateAvailable]
  );

  /**
   * User pressed "Update Now"
   * Downloads update bundle and applies with clean restart.
   */
  const applyUpdateNow = useCallback(async () => {
    if (!Updates.isEnabled) {
      setIsNotificationVisible(false);
      return;
    }

    try {
      setIsDownloading(true);
      setUpdateStatus("downloading");
      setUpdateError(null);

      // Download update bundle if not already completed
      if (!isDownloaded) {
        await Updates.fetchUpdateAsync();
        setIsDownloaded(true);
      }

      setUpdateStatus("applying");

      // Reload application into the new bundle
      await Updates.reloadAsync();
    } catch (err: any) {
      const errorMsg = err?.message || "Failed to download update. Please check your internet connection and try again.";
      console.warn("[CookVerse Updates] Apply failed:", errorMsg);
      setUpdateError(errorMsg);
      setUpdateStatus("error");
      setIsDownloading(false);
    }
  }, [isDownloaded]);

  /**
   * User pressed "Later"
   * Dismisses modal and applies cooldown to prevent repeated interruptions.
   */
  const dismissUpdateLater = useCallback(() => {
    setIsNotificationVisible(false);
    dismissedUntilRef.current = Date.now() + DISMISS_COOLDOWN_MS;
  }, []);

  // Automatic non-blocking check on app startup (after 3.5s delay for smooth initial render)
  useEffect(() => {
    if (Updates.isEnabled) {
      const startupTimer = setTimeout(() => {
        checkForUpdates(false);
      }, 3500);
      return () => clearTimeout(startupTimer);
    }
  }, [checkForUpdates]);

  // Automatic check when app returns from background (throttled)
  useEffect(() => {
    if (!Updates.isEnabled) return;

    const subscription = AppState.addEventListener("change", (nextState: AppStateStatus) => {
      if (nextState === "active") {
        const now = Date.now();
        if (now - lastCheckTimestampRef.current > FOREGROUND_CHECK_THROTTLE_MS) {
          checkForUpdates(false);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [checkForUpdates]);

  return (
    <UpdateContext.Provider
      value={{
        updateStatus,
        isUpdateAvailable,
        isChecking,
        isDownloading,
        isDownloaded,
        isNotificationVisible,
        lastCheckedTime,
        updateError,
        checkForUpdates,
        applyUpdateNow,
        dismissUpdateLater,
        setIsNotificationVisible,
      }}
    >
      {children}
    </UpdateContext.Provider>
  );
};

export const useAppUpdates = () => {
  const context = useContext(UpdateContext);
  if (!context) {
    throw new Error("useAppUpdates must be used within an UpdateProvider");
  }
  return context;
};

export default UpdateContext;
