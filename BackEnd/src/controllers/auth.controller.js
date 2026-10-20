import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import AuthService from "../services/auth.service.js";
import EmailService from "../services/email.service.js";
import BrevoEmailService from "../services/brevo.service.js";

const getCookieName = () => process.env.COOKIE_NAME || "cookverse_token";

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

