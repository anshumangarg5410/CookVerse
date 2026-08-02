import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("cookverse_logged_in") === "true";
  });

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("cookverse_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (userData = { name: "Chef", email: "chef@cookverse.com" }) => {
    setIsLoggedIn(true);
    setUser(userData);
    localStorage.setItem("cookverse_logged_in", "true");
    localStorage.setItem("cookverse_user", JSON.stringify(userData));
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    localStorage.removeItem("cookverse_logged_in");
    localStorage.removeItem("cookverse_user");
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
