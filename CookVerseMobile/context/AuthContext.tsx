import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import * as Linking from "expo-linking";
import { authService, UserData } from "../services/authService";
import { storage } from "../utils/storage";
import { waitForBackendReady } from "../services/healthService";

export interface UserSession extends UserData {
  name: string;
  email: string;
  tier?: string;
}

const ONBOARDING_STORAGE_KEY = "cookverse_has_seen_intro";
const PERSONALIZATION_STORAGE_KEY = "cookverse_personalization_completed";

interface AuthContextType {
  isAuthModalOpen: boolean;
  authTab: "login" | "signup";
  isLoggedIn: boolean;
  currentUser: UserSession | null;
  isLoading: boolean;
  hasSeenOnboarding: boolean;
  hasCompletedPersonalization: boolean;
  setHasSeenOnboarding: (seen: boolean) => Promise<void>;
  setHasCompletedPersonalization: (completed: boolean) => Promise<void>;
  openLogin: () => void;
  openSignUp: () => void;
  openAuth: (tab: "login" | "signup") => void;
  closeAuth: () => void;
  setAuthTab: (tab: "login" | "signup") => void;
  loginUser: (user: UserSession, isNewRegistration?: boolean) => void;
  logoutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateUserPreferences: (data: Partial<UserData>) => Promise<boolean>;
  updateUserProfile: (data: { name?: string; phone?: string; avatarUrl?: string }) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboardingState] = useState(false);
  const [hasCompletedPersonalization, setHasCompletedPersonalizationState] = useState(false);

  // Auto-restore session and storage flags on startup
  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        // 1. Read onboarding status
        const seenIntro = await storage.getItem(ONBOARDING_STORAGE_KEY);
        if (isMounted) {
          setHasSeenOnboardingState(seenIntro === "true");
        }

        // 2. Read personalization status
        const completedSetup = await storage.getItem(PERSONALIZATION_STORAGE_KEY);
        if (isMounted) {
          setHasCompletedPersonalizationState(completedSetup === "true");
        }

        // 3. Check for existing token and restore session
        const token = await authService.getStoredToken();
        if (token) {
          // If a token is stored, wait up to 25s for the waking backend to respond
          await waitForBackendReady(25000);
          if (!isMounted) return;

          const user = await authService.getCurrentUser();
          if (user && isMounted) {
            const isPersonalized =
              user.onboardingCompleted === true ||
              completedSetup === "true" ||
              Boolean(user.preferences?.dietaryPreference || user.dietaryPreferences?.length);

            setCurrentUser({
              ...user,
              name: user.name || "Chef",
              email: user.email,
              tier: user.tier || (user.role === "admin" ? "Executive Chef" : "Pro Chef Member"),
            });
            setIsLoggedIn(true);
            setHasCompletedPersonalizationState(Boolean(isPersonalized));
          } else if (isMounted) {
            // Only clear logged in state if token was explicitly revoked/cleared (e.g. 401 response)
            const stillHasToken = await authService.getStoredToken();
            if (!stillHasToken) {
              setIsLoggedIn(false);
              setCurrentUser(null);
            }
          }
        }
      } catch (err) {
        console.warn("Session restore error:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const setHasSeenOnboarding = useCallback(async (seen: boolean) => {
    setHasSeenOnboardingState(seen);
    try {
      if (seen) {
        await storage.setItem(ONBOARDING_STORAGE_KEY, "true");
      } else {
        await storage.removeItem(ONBOARDING_STORAGE_KEY);
      }
    } catch (err) {
      console.warn("Error saving onboarding state:", err);
    }
  }, []);

  const setHasCompletedPersonalization = useCallback(async (completed: boolean) => {
    setHasCompletedPersonalizationState(completed);
    try {
      if (completed) {
        await storage.setItem(PERSONALIZATION_STORAGE_KEY, "true");
        // Also persist onboardingCompleted flag to backend
        await authService.updatePreferences({
          // @ts-ignore
          onboardingCompleted: true,
        }).catch(() => null);
      } else {
        await storage.removeItem(PERSONALIZATION_STORAGE_KEY);
      }
    } catch (err) {
      console.warn("Error saving personalization state:", err);
    }
  }, []);

  const openLogin = useCallback(() => {
    setAuthTab("login");
    setIsAuthModalOpen(true);
  }, []);

  const openSignUp = useCallback(() => {
    setAuthTab("signup");
    setIsAuthModalOpen(true);
  }, []);

  const openAuth = useCallback((tab: "login" | "signup" = "login") => {
    setAuthTab(tab);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const loginUser = useCallback((user: UserSession, isNewRegistration = false) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    setIsAuthModalOpen(false);

    if (isNewRegistration) {
      // New user must go through personalization
      setHasCompletedPersonalizationState(false);
      storage.removeItem(PERSONALIZATION_STORAGE_KEY).catch(() => null);
    } else {
      // Existing user: mark personalization complete
      setHasCompletedPersonalizationState(true);
      storage.setItem(PERSONALIZATION_STORAGE_KEY, "true").catch(() => null);
    }
  }, []);

  // Handle incoming OAuth deep links (e.g. cookverse://(auth)/callback?token=...)
  useEffect(() => {
    let isMounted = true;

    const handleDeepLink = async (urlStr: string | null) => {
      if (!urlStr) return;
      try {
        const parsed = Linking.parse(urlStr);
        const token = parsed.queryParams?.token;
        if (token && typeof token === "string") {
          setIsLoading(true);
          const res = await authService.handleAuthCallbackToken(token);
          if (res.success && res.user && isMounted) {
            loginUser(res.user as UserSession, false);
          }
          if (isMounted) setIsLoading(false);
        }
      } catch (err) {
        console.warn("Deep link auth error:", err);
      }
    };

    Linking.getInitialURL().then(handleDeepLink);

    const subscription = Linking.addEventListener("url", (event) => {
      handleDeepLink(event.url);
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, [loginUser]);

  const logoutUser = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setCurrentUser(null);
      setIsLoggedIn(false);
      setIsAuthModalOpen(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const user = await authService.getCurrentUser();
    if (user) {
      setCurrentUser({
        ...user,
        name: user.name || "Chef",
        email: user.email,
        tier: user.tier || (user.role === "admin" ? "Executive Chef" : "Pro Chef Member"),
      });
      setIsLoggedIn(true);
    }
  }, []);

  const updateUserPreferences = useCallback(async (data: Partial<UserData>): Promise<boolean> => {
    const res = await authService.updatePreferences(data);
    if (res.success && res.user) {
      setCurrentUser((prev) => (prev ? { ...prev, ...res.user } : (res.user as UserSession)));
      return true;
    }
    return false;
  }, []);

  const updateUserProfile = useCallback(async (data: { name?: string; phone?: string; avatarUrl?: string }): Promise<boolean> => {
    const res = await authService.updateProfile(data);
    if (res.success && res.user) {
      setCurrentUser((prev) => (prev ? { ...prev, ...res.user } : (res.user as UserSession)));
      return true;
    }
    return false;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthModalOpen,
        authTab,
        isLoggedIn,
        currentUser,
        isLoading,
        hasSeenOnboarding,
        hasCompletedPersonalization,
        setHasSeenOnboarding,
        setHasCompletedPersonalization,
        openLogin,
        openSignUp,
        openAuth,
        closeAuth,
        setAuthTab,
        loginUser,
        logoutUser,
        refreshProfile,
        updateUserPreferences,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
