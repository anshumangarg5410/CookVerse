import axios from "axios";
import crypto from "crypto";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import AuthService from "../services/auth.service.js";
import EmailService from "../services/email.service.js";
import BrevoEmailService from "../services/brevo.service.js";

const getCookieName = () => process.env.COOKIE_NAME || "cookverse_token";

/**
 * Helper to get the canonical Google callback URL
 */
const getGoogleCallbackUrl = (req) => {
  if (process.env.GOOGLE_CALLBACK_URL) {
    return process.env.GOOGLE_CALLBACK_URL;
  }
  const forwardedProto = req.get("x-forwarded-proto");
  const protocol = forwardedProto ? forwardedProto.split(",")[0].trim() : (req.protocol || "http");
  const host = req.get("host") || "localhost:8000";
  return `${protocol}://${host}/api/auth/google/callback`;
};

/**
 * Helper to resolve frontend redirect destination
 */
const getFrontendUrl = (returnTo) => {
  const defaultFrontend = process.env.FRONTEND_URL || process.env.CLIENT_URL || "http://localhost:5173";
  if (!returnTo) return defaultFrontend;

  try {
    const parsed = new URL(returnTo);
    // Allow custom mobile deep link schemes (CookVerse mobile app & Expo Go)
    if (
      parsed.protocol === "cookverse:" ||
      parsed.protocol === "exp:" ||
      parsed.protocol === "exps:"
    ) {
      return returnTo;
    }

    // Allow localhost, 127.0.0.1, or registered cookverse / anshumangarg domains
    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "anshumangarg5410.tech" ||
      parsed.hostname.endsWith(".anshumangarg5410.tech") ||
      parsed.hostname.endsWith(".vercel.app")
    ) {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Ignore invalid returnTo
  }
  return defaultFrontend;
};

/**
 * Helper to build redirect URL for web or mobile deep link
 */
const buildRedirectUrl = (baseUrl, params = {}) => {
  const isCustomScheme =
    baseUrl.startsWith("cookverse:") ||
    baseUrl.startsWith("exp:") ||
    baseUrl.startsWith("exps:");
  const searchParams = new URLSearchParams(params).toString();

  if (isCustomScheme) {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${searchParams ? separator + searchParams : ""}`;
  }

  const cleanBase = baseUrl.replace(/\/+$/, "");
  if (cleanBase.endsWith("/callback")) {
    const separator = cleanBase.includes("?") ? "&" : "?";
    return `${cleanBase}${searchParams ? separator + searchParams : ""}`;
  }
  if (params.error) {
    return `${cleanBase}/login?${searchParams}`;
  }
  return `${cleanBase}/auth/callback?${searchParams}`;
};

/**
 * Controller initiating Google OAuth flow
 * GET /api/auth/google
 */
export const googleAuthInitiate = asyncHandler(async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const returnTo = req.query.returnTo || req.query.from || "";
  const frontendUrl = getFrontendUrl(returnTo);

  if (!clientId || !clientSecret) {
    const errorMsg = "Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET).";
    if (req.accepts("html") || returnTo) {
      return res.redirect(buildRedirectUrl(frontendUrl, { error: errorMsg }));
    }
    return ApiResponse.error(res, 503, errorMsg);
  }

  const callbackUrl = getGoogleCallbackUrl(req);

  // Encode returnTo and random nonce into state
  const statePayload = {
    returnTo: frontendUrl,
    nonce: crypto.randomBytes(16).toString("hex"),
  };
  const state = Buffer.from(JSON.stringify(statePayload)).toString("base64url");

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", callbackUrl);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "select_account");
  authUrl.searchParams.set("state", state);

  return res.redirect(authUrl.toString());
});

/**
 * Controller handling Google OAuth callback
 * GET /api/auth/google/callback
 */
export const googleAuthCallback = asyncHandler(async (req, res) => {
  const { code, error, state } = req.query;

  // 1. Decode state to determine redirect target
  let frontendUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || "http://localhost:5173";
  if (state) {
    try {
      const decoded = JSON.parse(Buffer.from(state, "base64url").toString("utf-8"));
      if (decoded.returnTo) {
        frontendUrl = getFrontendUrl(decoded.returnTo);
      }
    } catch {
      // Fall back to default frontendUrl
    }
  }

  // 2. Handle Google OAuth error (e.g., user clicked Cancel)
  if (error) {
    return res.redirect(buildRedirectUrl(frontendUrl, { error: `Google login was cancelled: ${error}` }));
  }

  if (!code) {
    return res.redirect(buildRedirectUrl(frontendUrl, { error: "Authorization code was not provided by Google." }));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackUrl = getGoogleCallbackUrl(req);

  if (!clientId || !clientSecret) {
    return res.redirect(buildRedirectUrl(frontendUrl, { error: "Server Google OAuth configuration is missing." }));
  }

  try {
    // 3. Exchange authorization code for tokens
    const tokenResponse = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: "authorization_code",
      }).toString(),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        timeout: 15000,
      }
    );

    const { access_token } = tokenResponse.data;
    if (!access_token) {
      return res.redirect(buildRedirectUrl(frontendUrl, { error: "Failed to retrieve access token from Google." }));
    }

    // 4. Retrieve user profile information from Google
    const profileResponse = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${access_token}` },
      timeout: 10000,
    });

    const { sub: googleId, email, name, picture } = profileResponse.data;

    if (!email) {
      return res.redirect(buildRedirectUrl(frontendUrl, { error: "Google account did not provide an email address." }));
    }

    // 5. Authenticate or register in database
    const { user, token, cookieOptions, isNewUser } = await AuthService.googleLoginOrRegister({
      googleId,
      email,
      name,
      avatarUrl: picture,
    });

    // 6. Set HttpOnly authentication cookie
    res.cookie(getCookieName(), token, cookieOptions);

    // 7. Non-blocking email dispatches
    if (isNewUser) {
      BrevoEmailService.triggerWelcomeEmail(user);
      EmailService.triggerRegistrationNotification(user, req);
    } else {
      EmailService.triggerLoginNotification(user, req);
    }

    // 8. Redirect user to frontend or mobile app with auth token
    return res.redirect(buildRedirectUrl(frontendUrl, { token }));
  } catch (err) {
    const errorDetails = err.response?.data?.error_description || err.response?.data?.error || err.message || "Authentication failed";
    console.error("❌ Google OAuth callback error:", errorDetails);
    return res.redirect(buildRedirectUrl(frontendUrl, { error: `Google authentication failed: ${errorDetails}` }));
  }
});

/**
 * Controller handling user registration
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, preferences, dietaryExclusions, allergies, nutritionProfile } = req.body;

  const result = await AuthService.register({
    name,
    email,
    password,
    preferences,
    dietaryExclusions,
    allergies,
    nutritionProfile,
  });
  const user = result.user || result;
  const token = result.token;
  const cookieOptions = result.cookieOptions;

  if (token && cookieOptions) {
    res.cookie(getCookieName(), token, cookieOptions);
  }

  // 1. Trigger user-facing welcome email via Brevo (non-blocking)
  BrevoEmailService.triggerWelcomeEmail(user);

  // 2. Trigger administrator notification email via Resend (non-blocking)
  EmailService.triggerRegistrationNotification(user, req);

  return ApiResponse.created(res, "Account created successfully.", { user, token });
});

/**
 * Controller handling user login
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;

  const { user, token, cookieOptions } = await AuthService.login({
    email,
    password,
    rememberMe,
  });

  // Set signed HttpOnly authentication cookie
  res.cookie(getCookieName(), token, cookieOptions);

  // Trigger administrator notification email (non-blocking)
  EmailService.triggerLoginNotification(user, req);

  return ApiResponse.success(res, 200, "Login successful.", {
    user,
    token, // Also return token in response body for mobile clients
  });
});

/**
 * Controller handling user logout
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (_req, res) => {
  const cookieOptions = AuthService.getCookieOptions();

  // Clear authentication cookie using matching options
  res.clearCookie(getCookieName(), {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });

  return ApiResponse.success(res, 200, "Logged out successfully.");
});

/**
 * Controller retrieving authenticated user's profile
 * GET /api/auth/me
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await AuthService.getCurrentUser(req.user.id);

  return ApiResponse.success(res, 200, "User profile retrieved successfully.", {
    user,
  });
});

/**
 * Controller handling forgot password request
 * POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const result = await AuthService.forgotPassword(email);
  return ApiResponse.success(res, 200, result.message, result);
});

/**
 * Controller handling reset password request
 * POST /api/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const result = await AuthService.resetPassword({ token, password });
  return ApiResponse.success(res, 200, result.message);
});

/**
 * Controller updating user profile
 * PATCH /api/auth/profile
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatarUrl } = req.body;
  const user = await AuthService.updateProfile(req.user.id, { name, phone, avatarUrl });
  return ApiResponse.success(res, 200, "Profile updated successfully.", { user });
});

/**
 * Controller retrieving user preferences
 * GET /api/auth/preferences
 */
export const getPreferences = asyncHandler(async (req, res) => {
  const user = await AuthService.getCurrentUser(req.user.id);
  return ApiResponse.success(res, 200, "Preferences retrieved successfully.", {
    preferences: user.preferences,
    onboardingCompleted: user.onboardingCompleted,
    dietaryPreferences: user.dietaryPreferences,
  });
});

/**
 * Controller updating user preferences & goals
 * PATCH /api/auth/preferences
 * PUT /api/auth/preferences
 */
export const updatePreferences = asyncHandler(async (req, res) => {
  const user = await AuthService.updatePreferences(req.user.id, req.body);
  return ApiResponse.success(res, 200, "Preferences updated successfully.", { user });
});

/**
 * Controller changing password for logged-in user
 * POST /api/auth/change-password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const result = await AuthService.changePassword(req.user.id, { currentPassword, newPassword });
  return ApiResponse.success(res, 200, result.message);
});

/**
 * Controller deleting user account
 * DELETE /api/auth/account
 */
export const deleteAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const result = await AuthService.deleteAccount(req.user.id, password);

  // Clear authentication cookie
  const cookieOptions = AuthService.getCookieOptions();
  res.clearCookie(getCookieName(), {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });

  return ApiResponse.success(res, 200, result.message);
});

/**
 * Controller exporting user data
 * GET /api/auth/export-data
 */
export const exportData = asyncHandler(async (req, res) => {
  const data = await AuthService.exportData(req.user.id);
  return ApiResponse.success(res, 200, "User data exported successfully.", data);
});

/**
 * Controller uploading user avatar
 * POST /api/user/avatar
 */
export const uploadAvatar = asyncHandler(async (req, res) => {
  let fileBuffer = req.file?.buffer;

  if (!fileBuffer && req.body?.image) {
    const matches = req.body.image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      const mime = matches[1].toLowerCase();
      if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(mime)) {
        return res.status(400).json({
          success: false,
          message: "Invalid image format. Only JPEG, PNG, and WebP are allowed.",
        });
      }
      fileBuffer = Buffer.from(matches[2], "base64");
    }
  }

  if (!fileBuffer) {
    return res.status(400).json({
      success: false,
      message: "Please select an image file to upload.",
    });
  }

  if (fileBuffer.length > 5 * 1024 * 1024) {
    return res.status(400).json({
      success: false,
      message: "Image file size exceeds the 5MB limit.",
    });
  }

  const user = await AuthService.uploadAvatar(req.user.id, fileBuffer);
  return ApiResponse.success(res, 200, "Profile picture updated successfully.", { user });
});

/**
 * Controller deleting user avatar
 * DELETE /api/user/avatar
 */
export const deleteAvatar = asyncHandler(async (req, res) => {
  const user = await AuthService.deleteAvatar(req.user.id);
  return ApiResponse.success(res, 200, "Profile picture removed successfully.", { user });
});

/**
 * Controller retrieving user profile with avatar
 * GET /api/user/profile
 */
export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await AuthService.getCurrentUser(req.user.id);
  return ApiResponse.success(res, 200, "User profile retrieved successfully.", { user });
});

