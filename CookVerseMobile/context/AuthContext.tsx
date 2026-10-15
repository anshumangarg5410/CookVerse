import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService, UserData } from "../services/authService";

export interface UserSession extends UserData {
  name: string;
  email: string;
  tier?: string;
}

interface AuthContextType {
  isAuthModalOpen: boolean;
  authTab: "login" | "signup";
  isLoggedIn: boolean;
  currentUser: UserSession | null;
  isLoading: boolean;
  openLogin: () => void;
  openSignUp: () => void;
  openAuth: (tab: "login" | "signup") => void;
  closeAuth: () => void;
  setAuthTab: (tab: "login" | "signup") => void;
  loginUser: (user: UserSession) => void;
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

  // Auto-restore session from SecureStore on startup
  useEffect(() => {
    (async () => {
      try {
        const token = await authService.getStoredToken();
        if (token) {
          const user = await authService.getCurrentUser();
          if (user) {
            setCurrentUser({
              ...user,
              name: user.name || "Chef",
              email: user.email,
              tier: user.tier || (user.role === "admin" ? "Executive Chef" : "Pro Chef Member"),
            });
            setIsLoggedIn(true);
          } else {
            // Token expired or invalid
            setIsLoggedIn(false);
            setCurrentUser(null);
          }
        }
      } catch (err) {
        console.warn("Session restore error:", err);
      } finally {
        setIsLoading(false);
      }
    })();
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

  const loginUser = useCallback((user: UserSession) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    setIsAuthModalOpen(false);
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setCurrentUser(null);
      setIsLoggedIn(false);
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
