import { Router } from "express";
import {
  register,
  login,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  updateProfile,
  getPreferences,
  updatePreferences,
  changePassword,
  deleteAccount,
  exportData,
  googleAuthInitiate,
  googleAuthCallback,
  uploadAvatar,
  deleteAvatar,
} from "../controllers/auth.controller.js";
import { avatarUploadMiddleware } from "../middleware/upload.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  updatePreferencesSchema,
  changePasswordSchema,
  deleteAccountSchema,
} from "../validators/auth.validator.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { authRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

// Public routes with rate limiting & validation
router.post("/register", authRateLimiter, validate(registerSchema), register);
router.post("/login", authRateLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.post("/forgot-password", authRateLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", authRateLimiter, validate(resetPasswordSchema), resetPassword);

// Google OAuth 2.0 public endpoints
router.get("/google", googleAuthInitiate);
router.get("/google/callback", googleAuthCallback);

// Protected routes requiring valid JWT and schema validation
router.get("/me", requireAuth, getCurrentUser);
router.get("/profile", requireAuth, getCurrentUser);
router.post("/avatar", requireAuth, avatarUploadMiddleware, uploadAvatar);
router.delete("/avatar", requireAuth, deleteAvatar);
router.patch("/profile", requireAuth, validate(updateProfileSchema), updateProfile);
router.get("/preferences", requireAuth, getPreferences);
router.patch("/preferences", requireAuth, validate(updatePreferencesSchema), updatePreferences);
router.put("/preferences", requireAuth, validate(updatePreferencesSchema), updatePreferences);
router.post("/change-password", requireAuth, validate(changePasswordSchema), changePassword);
router.delete("/account", requireAuth, validate(deleteAccountSchema), deleteAccount);
router.get("/export-data", requireAuth, exportData);

export default router;
