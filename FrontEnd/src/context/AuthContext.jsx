import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, logoutUser as apiLogoutUser } from "../services/authService";
import { waitForBackendReady } from "../services/healthService";
import {
  initGuestDemoData,
  clearGuestSession,
  isGuestModeActive,
} from "../services/guestDemoData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("cookverse_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(true);

  // Sync and verify current session with backend on initial load
  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      try {
        const stored = localStorage.getItem("cookverse_user");
        let parsed = null;
        try {
          if (stored) parsed = JSON.parse(stored);
        } catch {
          // ignore
        }

        // If active session is a guest session, initialize demo state & skip backend verification
        if (parsed?.isGuest || isGuestModeActive()) {
          initGuestDemoData();
          if (isMounted) {
            setUser((prev) => prev?.isGuest ? prev : parsed);
            setIsLoading(false);
          }
          return;
        }

        const hasStoredUser = Boolean(stored);
        if (hasStoredUser) {
          // If the user has a stored session, allow the waking backend up to 25s to spin up
          await waitForBackendReady(25000);
        }

        if (!isMounted) return;

        const res = await getCurrentUser();
        if (isMounted) {
          if (res?.success && res?.data?.user) {
            const fetchedUser = res.data.user;
            setUser((prev) => {
              const updated = {
                ...prev,
                ...fetchedUser,
                id: fetchedUser.id,
                name: fetchedUser.name || prev?.name || "Chef",
                email: fetchedUser.email || prev?.email || "",
                role: fetchedUser.role || "user",
                avatar: fetchedUser.avatar || prev?.avatar,
                avatarUrl: fetchedUser.avatarUrl || fetchedUser.avatar?.url || prev?.avatarUrl || "",
                onboardingCompleted: fetchedUser.onboardingCompleted ?? prev?.onboardingCompleted ?? false,
                preferences: fetchedUser.preferences || prev?.preferences || {},
                isGuest: false,
              };
              localStorage.setItem("cookverse_user", JSON.stringify(updated));
              return updated;
            });
          } else {
            // Only purge local session if backend explicitly rejected the token (401/403)
            // Never purge on network errors, cold start timeouts, or transient 5xx responses
            if (
              res?.isUnauthorized ||
              res?.status === 401 ||
              res?.status === 403
            ) {
              setUser(null);
              localStorage.removeItem("cookverse_user");
            }
          }
        }
      } catch (err) {
        console.warn("Session verification warning:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback((userData) => {
    if (!userData) return;
    const sessionUser = {
      ...userData,
      id: userData.id || userData._id || "user-" + Date.now(),
      name: userData.name || (userData.email ? userData.email.split("@")[0] : "Chef"),
      email: userData.email || "",
      role: userData.role || "user",
      avatar: userData.avatar || (userData.avatarUrl ? { url: userData.avatarUrl, source: "default" } : undefined),
      avatarUrl: userData.avatarUrl || userData.avatar?.url || "",
      onboardingCompleted: userData.onboardingCompleted ?? false,
      preferences: userData.preferences || {},
      isGuest: false,
    };
    clearGuestSession();
    setUser(sessionUser);
    localStorage.setItem("cookverse_user", JSON.stringify(sessionUser));
  }, []);

  const loginAsGuest = useCallback(() => {
    initGuestDemoData();
    const guestUser = {
      id: "guest_" + Math.random().toString(36).substring(2, 9),
      name: "Guest Explorer",
      email: "",
      role: "guest",
      isGuest: true,
      avatar: { url: "/logo/onlylogo.png", source: "guest" },
      avatarUrl: "/logo/onlylogo.png",
      onboardingCompleted: true,
      preferences: {
        healthGoals: ["General healthy eating"],
        dietaryPreferences: ["Balanced"],
        allergies: [],
      },
    };
    setUser(guestUser);
    localStorage.setItem("cookverse_user", JSON.stringify(guestUser));
    return guestUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (!user?.isGuest) {
        await apiLogoutUser();
      }
    } catch (err) {
      console.warn("Backend logout warning:", err);
    } finally {
      queryClient.clear();
      clearGuestSession();
      setUser(null);
      localStorage.removeItem("cookverse_user");
    }
  }, [queryClient, user]);

  const updateUser = useCallback((updatedUserData) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUserData };
      localStorage.setItem("cookverse_user", JSON.stringify(merged));
      return merged;
    });
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    isGuest: Boolean(user?.isGuest),
    isLoading,
    login,
    loginAsGuest,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
