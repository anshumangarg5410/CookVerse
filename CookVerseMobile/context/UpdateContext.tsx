import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { AppState, AppStateStatus, Platform } from "react-native";
import * as Updates from "expo-updates";

interface UpdateContextType {
  isUpdateAvailable: boolean;
  isChecking: boolean;
  isDownloading: boolean;
  isNotificationVisible: boolean;
  lastCheckedTime: Date | null;
  updateError: string | null;
  checkForUpdates: (manual?: boolean) => Promise<{ available: boolean; message: string }>;
  applyUpdateNow: () => Promise<void>;
  dismissUpdateLater: () => void;
}

const UpdateContext = createContext<UpdateContextType | undefined>(undefined);

// Dismiss cooldown: 4 hours (so "Later" doesn't repeatedly nag during the same session)
const DISMISS_COOLDOWN_MS = 4 * 60 * 60 * 1000;
// Background check throttle: at most once every 30 minutes
const BACKGROUND_CHECK_THROTTLE_MS = 30 * 60 * 1000;

export const UpdateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<Date | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const dismissedUntilRef = useRef<number>(0);
  const lastCheckTimestampRef = useRef<number>(0);

  /**
   * Check for updates from Expo / EAS Update Server
   */
  const checkForUpdates = useCallback(
    async (manual: boolean = false): Promise<{ available: boolean; message: string }> => {
      // In development, on web, or Expo Go, expo-updates is disabled
      if (!Updates.isEnabled) {
        const msg = __DEV__
          ? "OTA updates are disabled in local development mode."
          : Platform.OS === "web"
          ? "Web platform uses instant browser reloading."
          : "Updates are enabled in standalone production builds.";
        if (manual) {
          return { available: false, message: msg };
        }
        return { available: false, message: "" };
      }

      try {
        setIsChecking(true);
        setUpdateError(null);
        lastCheckTimestampRef.current = Date.now();
        setLastCheckedTime(new Date());

        const checkResult = await Updates.checkForUpdateAsync();

        if (checkResult.isAvailable) {
          setIsUpdateAvailable(true);
          const isSilenced = Date.now() < dismissedUntilRef.current;
          if (manual || !isSilenced) {
            setIsNotificationVisible(true);
          }
          return { available: true, message: "A new version of CookVerse is available." };
        } else {
          setIsUpdateAvailable(false);
          return { available: false, message: "CookVerse is up to date." };
        }
      } catch (err: any) {
        const errorMsg = err?.message || "Failed to check for updates.";
        console.warn("[Expo Updates] Check failed:", errorMsg);
        setUpdateError(errorMsg);
        return { available: false, message: errorMsg };
      } finally {
        setIsChecking(false);
      }
    },
    []
  );

  /**
   * User pressed "Update Now"
   * Downloads the update bundle and immediately reloads the application.
   */
  const applyUpdateNow = useCallback(async () => {
    if (!Updates.isEnabled) {
      setIsNotificationVisible(false);
      return;
    }

    try {
      setIsDownloading(true);
      setUpdateError(null);

      // Download update bundle from EAS
      await Updates.fetchUpdateAsync();

      // Reload application with freshly fetched JS & asset bundle
      await Updates.reloadAsync();
    } catch (err: any) {
      const errorMsg = err?.message || "Failed to download update.";
      console.warn("[Expo Updates] Download or reload failed:", errorMsg);
      setUpdateError(errorMsg);
      setIsDownloading(false);
    }
  }, []);

  /**
   * User pressed "Later"
   * Dismisses the banner and sets a 4-hour cooldown so they can finish their meal prep uninterrupted.
   */
  const dismissUpdateLater = useCallback(() => {
    setIsNotificationVisible(false);
    dismissedUntilRef.current = Date.now() + DISMISS_COOLDOWN_MS;
  }, []);

  // Check on startup after 3.5s delay to allow auth & UI hydration to finish
  useEffect(() => {
    if (Updates.isEnabled) {
      const timer = setTimeout(() => {
        checkForUpdates(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [checkForUpdates]);

  // Check on foreground resume if enough time has passed
  useEffect(() => {
    if (!Updates.isEnabled) return;

    const subscription = AppState.addEventListener("change", (nextState: AppStateStatus) => {
      if (nextState === "active") {
        const now = Date.now();
        if (now - lastCheckTimestampRef.current > BACKGROUND_CHECK_THROTTLE_MS) {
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
        isUpdateAvailable,
        isChecking,
        isDownloading,
        isNotificationVisible,
        lastCheckedTime,
        updateError,
        checkForUpdates,
        applyUpdateNow,
        dismissUpdateLater,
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
