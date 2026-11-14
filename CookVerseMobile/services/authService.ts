/**
 * Authentication Service for CookVerse Mobile
 * 
 * Connected directly to CookVerse Live Backend on Render:
 * https://cookverse-axix.onrender.com/api
 * 
 * Uses expo-secure-store for secure JWT storage across app restarts.
 */

import * as Linking from "expo-linking";
import { API_ENDPOINTS } from "../constants/api";
import { storage } from "../utils/storage";
import { apiFetch } from "./apiClient";

const TOKEN_STORAGE_KEY = "cookverse_auth_jwt";

export interface UserData {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role?: string;
  tier?: string;
  onboardingCompleted?: boolean;
  dietaryPreferences?: string[];
  dietaryExclusions?: string[];
  allergies?: string[];
  preferences?: {
    dietaryPreference?: string;
    dietaryExclusions?: string[];
    allergies?: string[];
    healthGoals?: string[];
    favoriteCuisines?: string[];
  };
  nutritionGoals?: {
    goal?: string;
    targetWeight?: string;
    dailyCalories?: number;
    proteinGoal?: number;
    activityLevel?: string;
    age?: number;
    height?: string;
    weight?: string;
  };
  appPreferences?: {
    language?: string;
    theme?: string;
    measurementUnits?: string;
    defaultServings?: number;
    recipeDisplay?: string;
  };
  notifications?: {
    recipeRecommendations?: boolean;
    mealPlanReminders?: boolean;
    nutritionInsights?: boolean;
    productScanAlerts?: boolean;
    marketingUpdates?: boolean;
  };
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: UserData;
}

// In-memory active authentication token for quick access
let activeToken: string | null = null;

export const authService = {
  /**
   * Get the current active token (or load from SecureStore if null)
   */
  async getStoredToken(): Promise<string | null> {
    if (activeToken) return activeToken;
    try {
      const stored = await storage.getItem(TOKEN_STORAGE_KEY);
      if (stored) {
        activeToken = stored;
      }
      return stored;
    } catch (err) {
      console.warn("Error reading stored JWT:", err);
      return null;
    }
  },

  /**
   * Get synchronous token cached in memory
   */
  getToken(): string | null {
    return activeToken;
  },

  /**
   * Set and persist token
   */
  async setToken(token: string | null) {
    activeToken = token;
    try {
      if (token) {
        await storage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        await storage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch (err) {
      console.warn("Error persisting token:", err);
    }
  },

  /**
   * Helper to build auth headers
   */
  async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.getStoredToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  },

  /**
   * Initiate Google OAuth 2.0 flow for mobile app
   */
  async initiateGoogleLogin(): Promise<void> {
    try {
      const redirectUri = Linking.createURL("(auth)/callback");
      const authUrl = `${API_ENDPOINTS.GOOGLE_AUTH}?returnTo=${encodeURIComponent(redirectUri)}`;
      await Linking.openURL(authUrl);
    } catch (err) {
      console.warn("Error initiating Google OAuth:", err);
      throw err;
    }
  },

  /**
   * Complete authentication from deep link token
   */
  async handleAuthCallbackToken(token: string): Promise<AuthResponse> {
    try {
      if (!token) {
        return { success: false, message: "No token provided." };
      }

      await this.setToken(token);
      const user = await this.getCurrentUser();

      if (!user) {
        return { success: false, message: "Failed to retrieve user profile." };
      }

      return {
        success: true,
        message: "Successfully logged in with Google!",
        token,
        user,
      };
    } catch (err: any) {
      console.warn("Error handling auth callback token:", err);
      return {
        success: false,
        message: err?.message || "Failed to finalize authentication.",
      };
    }
  },

  /**
   * Log in user with email & password via Render Backend API
   */
  async login(email: string, password: string, rememberMe = true): Promise<AuthResponse> {
    try {
      if (!email || !password) {
        return { success: false, message: "Email and password are required." };
      }

      const response = await apiFetch(API_ENDPOINTS.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMsg = result?.message || `Login failed (Status ${response.status})`;
        return { success: false, message: errorMsg };
      }

      const user = result?.data?.user;
      const token = result?.data?.token;

      if (token) {
        await this.setToken(token);
      }

      return {
        success: true,
        message: result?.message || "Welcome back to CookVerse!",
        token,
        user: {
          ...user,
          name: user?.name || email.split("@")[0],
          email: user?.email || email.toLowerCase(),
          tier: user?.role === "admin" ? "Executive Chef" : "Pro Chef Member",
        },
      };
    } catch (err: any) {
      console.warn("Mobile Login Network Error:", err);
      return {
        success: false,
        message: "Unable to connect to CookVerse server. Please check your internet connection.",
      };
    }
  },

  /**
   * Register a new user via Render Backend API
   */
  async register(
    name: string,
    email: string,
    password: string,
    preferences?: {
      dietaryPreferences?: string[];
      dietaryExclusions?: string[];
      allergies?: string[];
    }
  ): Promise<AuthResponse> {
    try {
      if (!name || !email || !password) {
        return { success: false, message: "All fields are required." };
      }

      const response = await apiFetch(API_ENDPOINTS.REGISTER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          dietaryPreferences: preferences?.dietaryPreferences || [],
          dietaryExclusions: preferences?.dietaryExclusions || [],
          allergies: preferences?.allergies || [],
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMsg = result?.message || `Registration failed (Status ${response.status})`;
        return { success: false, message: errorMsg };
      }

      const user = result?.data?.user;

      // Auto login after registration
      return await this.login(email, password);
    } catch (err: any) {
      console.warn("Mobile Register Network Error:", err);
      return {
        success: false,
        message: "Unable to connect to CookVerse server. Please check your internet connection.",
      };
    }
  },

  /**
   * Fetch current authenticated user profile (/api/auth/me)
   */
  async getCurrentUser(): Promise<UserData | null> {
    try {
      const headers = await this.getAuthHeaders();
      if (!headers["Authorization"]) return null;

      const response = await apiFetch(
        API_ENDPOINTS.ME,
        {
          method: "GET",
          headers,
        },
        { waitForReady: true, retryColdStart: true }
      );

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          await this.setToken(null);
        }
        return null;
      }

      const result = await response.json().catch(() => null);
      const user = result?.data?.user;
      if (user) {
        return {
          ...user,
          tier: user?.role === "admin" ? "Executive Chef" : "Pro Chef Member",
        };
      }
      return null;
    } catch (err) {
      console.warn("Get current user error:", err);
      return null;
    }
  },

  /**
   * Update basic profile info (name, phone, avatarUrl)
   */
  async updateProfile(data: { name?: string; phone?: string; avatarUrl?: string }): Promise<AuthResponse> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await apiFetch(API_ENDPOINTS.PROFILE, {
        method: "PATCH",
        headers,
        body: JSON.stringify(data),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        return { success: false, message: result?.message || "Failed to update profile." };
      }

      return {
        success: true,
        message: result?.message || "Profile updated successfully.",
        user: result?.data?.user,
      };
    } catch (err) {
      return { success: false, message: "Network error updating profile." };
    }
  },

  /**
   * Update dietary, nutrition, and app preferences
   */
  async updatePreferences(data: Partial<UserData>): Promise<AuthResponse> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await apiFetch(API_ENDPOINTS.PREFERENCES, {
        method: "PATCH",
        headers,
        body: JSON.stringify(data),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        return { success: false, message: result?.message || "Failed to update preferences." };
      }

      return {
        success: true,
        message: result?.message || "Preferences updated successfully.",
        user: result?.data?.user,
      };
    } catch (err) {
      return { success: false, message: "Network error updating preferences." };
    }
  },

  /**
   * Change password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<AuthResponse> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await apiFetch(API_ENDPOINTS.CHANGE_PASSWORD, {
        method: "POST",
        headers,
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const result = await response.json().catch(() => null);
      return {
        success: response.ok,
        message: result?.message || (response.ok ? "Password changed successfully." : "Failed to change password."),
      };
    } catch (err) {
      return { success: false, message: "Network error while changing password." };
    }
  },

  /**
   * Permanently delete user account
   */
  async deleteAccount(password?: string): Promise<AuthResponse> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await apiFetch(API_ENDPOINTS.DELETE_ACCOUNT, {
        method: "DELETE",
        headers,
        body: JSON.stringify({ password }),
      });

      const result = await response.json().catch(() => null);
      if (response.ok) {
        await this.setToken(null);
      }
      return {
        success: response.ok,
        message: result?.message || (response.ok ? "Account deleted." : "Failed to delete account."),
      };
    } catch (err) {
      return { success: false, message: "Network error deleting account." };
    }
  },

  /**
   * Export all user data as JSON
   */
  async exportData(): Promise<any> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await apiFetch(API_ENDPOINTS.EXPORT_DATA, {
        method: "GET",
        headers,
      });

      const result = await response.json().catch(() => null);
      if (response.ok) {
        return result?.data;
      }
      return null;
    } catch (err) {
      console.warn("Error exporting user data:", err);
      return null;
    }
  },

  /**
   * Log out user
   */
  async logout(): Promise<AuthResponse> {
    try {
      const headers = await this.getAuthHeaders();
      await apiFetch(API_ENDPOINTS.LOGOUT, {
        method: "POST",
        headers,
      }).catch(() => null);

      await this.setToken(null);

      return {
        success: true,
        message: "Logged out successfully.",
      };
    } catch {
      await this.setToken(null);
      return {
        success: true,
        message: "Logged out locally.",
      };
    }
  },

  /**
   * Request password reset
   */
  async resetPassword(email: string): Promise<AuthResponse> {
    try {
      if (!email) {
        return { success: false, message: "Email is required." };
      }

      const response = await apiFetch(API_ENDPOINTS.FORGOT_PASSWORD, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        return {
          success: false,
          message: result?.message || "Failed to process password reset request.",
        };
      }

      return {
        success: true,
        message:
          result?.message ||
          "If an account exists with this email, password reset instructions have been sent.",
      };
    } catch {
      return {
        success: false,
        message: "Unable to connect to server. Please check your internet connection.",
      };
    }
  },

  /**
   * Submit Contact Support inquiry to shared backend
   */
  async submitContactSupport(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
    category?: string;
  }): Promise<{ success: boolean; message: string; ticketId?: string }> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await apiFetch(API_ENDPOINTS.SUPPORT, {
        method: "POST",
        headers,
        body: JSON.stringify(data),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        return {
          success: false,
          message: result?.message || `Failed to send support inquiry (Status ${response.status})`,
        };
      }

      return {
        success: true,
        message: result?.message || "Your message has been sent successfully.",
        ticketId: result?.data?.ticketId,
      };
    } catch (err: any) {
      console.warn("Mobile Support Network Error:", err);
      return {
        success: false,
        message: "Unable to connect to CookVerse server. Please check your internet connection.",
      };
    }
  },

  /**
   * Complete password reset using secure token
   */
  async confirmPasswordReset(token: string, password: string): Promise<AuthResponse> {
    try {
      if (!token || !password) {
        return { success: false, message: "Token and new password are required." };
      }

      const response = await apiFetch(API_ENDPOINTS.RESET_PASSWORD, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), password }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        return {
          success: false,
          message: result?.message || "Password reset token is invalid or expired.",
        };
      }

      return {
        success: true,
        message: result?.message || "Password has been reset successfully. You can now log in.",
      };
    } catch {
      return {
        success: false,
        message: "Unable to connect to server. Please check your internet connection.",
      };
    }
  },
};

export default authService;
