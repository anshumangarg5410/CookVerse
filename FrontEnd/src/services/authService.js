import { API_BASE_URL } from "../config/constants.js";
import { apiFetch } from "./apiClient.js";

/**
 * Helper to retrieve stored auth token for requests
 */
export function getAuthHeaders(extraHeaders = {}) {
  const headers = { ...extraHeaders };
  try {
    const raw = localStorage.getItem("cookverse_user");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.token) {
        headers["Authorization"] = `Bearer ${parsed.token}`;
      }
    }
  } catch {
    // Ignore invalid stored json or storage access error
  }
  return headers;
}

/**
 * Log in user with email and password
 */
export async function loginUser({ email, password, rememberMe = false }) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password, rememberMe }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Login failed (${response.status})`);
    }

    return { success: true, data };
  } catch (error) {
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      return {
        success: false,
        isNetworkError: true,
        message: "Unable to connect to the backend server. Please verify your connection or backend server status.",
      };
    }
    return {
      success: false,
      message: error.message || "An unexpected error occurred during login.",
    };
  }
}

/**
 * Register a new user
 */
export async function registerUser({
  name,
  email,
  password,
  preferences,
  dietaryExclusions = [],
  allergies = [],
  nutritionProfile,
}) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
        preferences,
        dietaryExclusions,
        allergies,
        nutritionProfile,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Registration failed (${response.status})`);
    }

    return { success: true, data };
  } catch (error) {
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      return {
        success: false,
        isNetworkError: true,
        message: "Unable to connect to the backend server. Please verify your connection or backend server status.",
      };
    }
    return {
      success: false,
      message: error.message || "An unexpected error occurred during registration.",
    };
  }
}

/**
 * Get current authenticated user profile using cookie session
 */
export async function getCurrentUser() {
  try {
    const response = await apiFetch(
      `${API_BASE_URL}/auth/me`,
      {
        method: "GET",
        credentials: "include",
        headers: getAuthHeaders(),
      },
      { waitForReady: true, retryColdStart: true }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        isUnauthorized: response.status === 401 || response.status === 403,
        message: data.message || "Failed to fetch user session",
      };
    }

    return { success: true, data: data.data };
  } catch (error) {
    const isNetwork = error.name === "TypeError" && error.message.includes("fetch");
    return {
      success: false,
      isNetworkError: isNetwork,
      message: error.message,
    };
  }
}

/**
 * Log out user (clears HttpOnly cookie)
 */
export async function logoutUser() {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    return await response.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Request password reset email
 */
export async function requestPasswordReset(email) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send reset link.");
    }

    return { success: true, data };
  } catch (error) {
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      return {
        success: false,
        isNetworkError: true,
        message: "Password reset service will be linked when the mailer service is active.",
      };
    }
    return {
      success: false,
      message: error.message || "Failed to send reset email.",
    };
  }
}

/**
 * Reset password using verification token
 */
export async function resetPasswordWithToken({ token, password }) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to reset password.");
    }

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Failed to reset password.",
    };
  }
}

/**
 * Update user basic profile
 */
export async function updateUserProfile({ name, phone, avatarUrl }) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, phone, avatarUrl }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to update profile.");
    }
    return { success: true, user: data.data?.user };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Upload or replace user profile picture via Cloudinary
 */
export async function uploadUserAvatar(file) {
  try {
    const formData = new FormData();
    formData.append("avatar", file);

    const headers = getAuthHeaders({});
    delete headers["Content-Type"]; // Allow browser to specify boundary

    const response = await fetch(`${API_BASE_URL}/user/avatar`, {
      method: "POST",
      credentials: "include",
      headers,
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to upload profile picture.");
    }
    return { success: true, user: data.data?.user };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Remove user profile picture and restore default avatar
 */
export async function deleteUserAvatar() {
  try {
    const headers = getAuthHeaders({ "Content-Type": "application/json" });

    const response = await fetch(`${API_BASE_URL}/user/avatar`, {
      method: "DELETE",
      credentials: "include",
      headers,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to remove profile picture.");
    }
    return { success: true, user: data.data?.user };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Retrieve current user preferences
 */
export async function getUserPreferences() {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/preferences`, {
      method: "GET",
      credentials: "include",
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch preferences.");
    }
    return { success: true, data: data.data };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Update user preferences (dietary, nutrition, app, notifications)
 */
export async function updateUserPreferences(preferencesData) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/preferences`, {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(preferencesData),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to save preferences.");
    }
    return { success: true, user: data.data?.user };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Change account password
 */
export async function changeUserPassword({ currentPassword, newPassword }) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to change password.");
    }
    return { success: true, message: data.message };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Permanently delete user account
 */
export async function deleteUserAccount(password) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/account`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to delete account.");
    }
    return { success: true, message: data.message };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

/**
 * Export user account data
 */
export async function exportUserData() {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/export-data`, {
      method: "GET",
      credentials: "include",
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: data.message || "Failed to export data.",
      };
    }
    return { success: true, data: data.data };
  } catch (error) {
    const isNetwork = error.name === "TypeError" && error.message.includes("fetch");
    return {
      success: false,
      isNetworkError: isNetwork,
      message: error.message || "Network error while exporting data.",
    };
  }
}


