import React, { createContext, useContext, useState } from "react";

// Create context for storing authentication state
const AuthContext = createContext();

/**
 * Reads initial login state from browser localStorage.
 * Returns true if user is logged in, false otherwise.
 */
function getInitialLoginState() {
  const savedState = localStorage.getItem("cookverse_logged_in");
  return savedState === "true";
}

/**
 * Reads initial user object from browser localStorage.
 * Returns the parsed user object or null if not found.
 */
function getInitialUser() {
  const savedUser = localStorage.getItem("cookverse_user");
  if (savedUser) {
    return JSON.parse(savedUser);
  }
  return null;
}

/**
 * Authentication Provider component to wrap around the application.
 */
export function AuthProvider(props) {
  const children = props.children;

  const [isLoggedIn, setIsLoggedIn] = useState(getInitialLoginState);
  const [user, setUser] = useState(getInitialUser);

  /**
   * Logs in the user with user details and updates localStorage.
   */
  function login(userData) {
    const defaultUser = {
      name: "Chef",
      email: "chef@cookverse.com",
    };
    const currentUser = userData ? userData : defaultUser;

    setIsLoggedIn(true);
    setUser(currentUser);
    localStorage.setItem("cookverse_logged_in", "true");
    localStorage.setItem("cookverse_user", JSON.stringify(currentUser));
  }

  /**
   * Logs out the current user and clears authentication state from localStorage.
   */
  function logout() {
    setIsLoggedIn(false);
    setUser(null);
    localStorage.removeItem("cookverse_logged_in");
    localStorage.removeItem("cookverse_user");
  }

  // Create context object explicitly for readability
  const contextValue = {
    isLoggedIn: isLoggedIn,
    user: user,
    login: login,
    logout: logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to access authentication context.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

