import { createContext, useContext, useState, useEffect } from "react";
import {
  register as registerApi,
  login as loginApi,
  logout as logoutApi,
  getCurrentUser as getCurrentUserApi,
  updateAccountDetails as updateAccountApi,
  deleteAccount as deleteAccountApi,
} from "../services/auth.service";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCurrentUser = async () => {
    try {
      setLoading(true);
      const res = await getCurrentUserApi();
      if (res?.data) {
        setUser(res.data);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const loginUser = async (credentials) => {
    try {
      setError(null);
      const res = await loginApi(credentials);
      const loggedInUser = res?.data?.user || res?.data;
      setUser(loggedInUser);
      return { success: true, data: res };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to log in";
      setError(message);
      return { success: false, error: message };
    }
  };

  const registerUser = async (userData) => {
    try {
      setError(null);
      const res = await registerApi(userData);
      return { success: true, data: res?.data };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to register account";
      setError(message);
      return { success: false, error: message };
    }
  };

  const logoutUser = async () => {
    try {
      await logoutApi();
    } catch (err) {
      console.error("Logout API note:", err?.message || err);
    } finally {
      setUser(null);
    }
  };

  const updateUserProfile = async (details) => {
    try {
      setError(null);
      const res = await updateAccountApi(details);
      if (res?.data) {
        setUser(res.data);
      }
      return { success: true, data: res?.data };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to update profile";
      setError(message);
      return { success: false, error: message };
    }
  };

  const deleteUser = async () => {
    try {
      setError(null);
      await deleteAccountApi();
      setUser(null);
      return { success: true };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Failed to delete account";
      setError(message);
      return { success: false, error: message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        setError,
        isAuthenticated: !!user,
        loginUser,
        registerUser,
        logoutUser,
        updateUserProfile,
        deleteUser,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
