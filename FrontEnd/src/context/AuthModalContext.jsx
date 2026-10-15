import { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthModalContext = createContext(null);

export function AuthModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("login"); // "login" | "signup"

  const openLogin = useCallback(() => {
    setActiveTab("login");
    setIsOpen(true);
  }, []);

  const openSignUp = useCallback(() => {
    setActiveTab("signup");
    setIsOpen(true);
  }, []);

  const openAuth = useCallback((tab = "login") => {
    setActiveTab(tab);
    setIsOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Prevent background scrolling while modal is open without jumping position
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        closeAuth();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeAuth]);

  return (
    <AuthModalContext.Provider
      value={{
        isOpen,
        activeTab,
        setActiveTab,
        openLogin,
        openSignUp,
        openAuth,
        closeAuth,
      }}
    >
      {children}
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const context = useContext(AuthModalContext);
  if (!context) {
    throw new Error("useAuthModal must be used within an AuthModalProvider");
  }
  return context;
}
