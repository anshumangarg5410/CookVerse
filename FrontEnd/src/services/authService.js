// Authentication Service for CookVerse Frontend
// Connected to CookVerse Node/Express Backend API

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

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
        message: "Unable to connect to backend server. Make sure the CookVerse API is running on port 8000.",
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
export async function registerUser({ name, email, password }) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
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
        message: "Unable to connect to backend server. Make sure the CookVerse API is running on port 8000.",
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
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch user session");
    }

    return { success: true, data: data.data };
  } catch (error) {
    return {
      success: false,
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
