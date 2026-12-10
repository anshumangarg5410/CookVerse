import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { AppState, AppStateStatus, Platform } from "react-native";
import * as Updates from "expo-updates";
import { storage } from "../utils/storage";

const JUST_UPDATED_KEY = "cookverse_just_updated_ota";
const LAST_UPDATE_ID_KEY = "cookverse_last_seen_update_id";

export type UpdateStatus = "idle" | "checking" | "available" | "downloading" | "ready" | "applying" | "error";

interface UpdateContextType {
  updateStatus: UpdateStatus;
  isUpdateAvailable: boolean;
  isChecking: boolean;
  isDownloading: boolean;
  isNotificationVisible: boolean;
  isPostUpdateNoticeVisible: boolean;
  isDownloaded: boolean;
  lastCheckedTime: Date | null;
  updateError: string | null;
  checkForUpdates: (manual?: boolean) => Promise<{ available: boolean; message: string }>;
  applyUpdateNow: () => Promise<void>;
  dismissUpdateLater: () => void;
  dismissPostUpdateNotice: () => void;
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
  const [isPostUpdateNoticeVisible, setIsPostUpdateNoticeVisible] = useState(false);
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
          setUpdateStatus("downloading");
          setIsDownloading(true);

          // Automatically download and apply OTA update without prompting
          await Updates.fetchUpdateAsync();
          setIsDownloaded(true);
          setUpdateStatus("applying");

          await storage.setItem(JUST_UPDATED_KEY, "1");
          await Updates.reloadAsync();
          return { available: true, message: "Updating CookVerse..." };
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
        setIsDownloading(false);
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
      await storage.setItem(JUST_UPDATED_KEY, "1");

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

  const dismissPostUpdateNotice = useCallback(() => {
    setIsPostUpdateNoticeVisible(false);
  }, []);

  // Detect if the app just launched into a newly applied OTA update
  useEffect(() => {
    (async () => {
      try {
        const justUpdatedFlag = await storage.getItem(JUST_UPDATED_KEY);
        if (justUpdatedFlag === "1") {
          await storage.removeItem(JUST_UPDATED_KEY);
          setIsPostUpdateNoticeVisible(true);
        }

        const currentUpdateId = Updates.updateId;
        if (currentUpdateId) {
          const lastSeenId = await storage.getItem(LAST_UPDATE_ID_KEY);
          if (lastSeenId && lastSeenId !== currentUpdateId) {
            setIsPostUpdateNoticeVisible(true);
          }
          if (lastSeenId !== currentUpdateId) {
            await storage.setItem(LAST_UPDATE_ID_KEY, currentUpdateId);
          }
        }
      } catch (err) {
        console.warn("[CookVerse Updates] Post-update check error:", err);
      }
    })();
  }, []);

  // Automatic non-blocking check on app startup
  useEffect(() => {
    if (Updates.isEnabled) {
      const startupTimer = setTimeout(() => {
        checkForUpdates(false);
      }, 1200);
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
        isPostUpdateNoticeVisible,
        lastCheckedTime,
        updateError,
        checkForUpdates,
        applyUpdateNow,
        dismissUpdateLater,
        dismissPostUpdateNotice,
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
