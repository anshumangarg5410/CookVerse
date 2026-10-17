import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, logoutUser as apiLogoutUser } from "../services/authService";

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
        const res = await getCurrentUser();
        if (isMounted) {
          if (res?.success && res?.data?.user) {
            const fetchedUser = res.data.user;
            setUser((prev) => {
              const updated = {
                ...prev,
                ...fetchedUser,
                name: fetchedUser.name || prev?.name || "Chef",
                email: fetchedUser.email || prev?.email || "",
                onboardingCompleted: fetchedUser.onboardingCompleted ?? prev?.onboardingCompleted ?? false,
                preferences: fetchedUser.preferences || prev?.preferences || {},
              };
              localStorage.setItem("cookverse_user", JSON.stringify(updated));
              return updated;
            });
          } else {
            // Only clear if no local saved user exists or if backend rejected session
            // Keep local user if offline or network glitch
            if (res && !res.success && res.message?.includes("Authentication required")) {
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
      avatarUrl: userData.avatarUrl || "",
      onboardingCompleted: userData.onboardingCompleted ?? false,
      preferences: userData.preferences || {},
    };
    setUser(sessionUser);
    localStorage.setItem("cookverse_user", JSON.stringify(sessionUser));
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogoutUser();
    } catch (err) {
      console.warn("Backend logout warning:", err);
    } finally {
      queryClient.clear();
      setUser(null);
      localStorage.removeItem("cookverse_user");
    }
  }, [queryClient]);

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
    isLoading,
    login,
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
