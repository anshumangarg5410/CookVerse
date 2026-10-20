import { z } from "zod";

/**
 * Validation schema for User Registration
 */
export const registerSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters long")
    .max(60, "Name cannot exceed 60 characters"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email("Please provide a valid email address")
    .toLowerCase(),
  password: z
    .string({ required_error: "Password is required" })
    .min(6, "Password must be at least 6 characters long")
    .max(100, "Password cannot exceed 100 characters"),
  dietaryExclusions: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  preferences: z.record(z.any()).optional(),
  nutritionProfile: z.record(z.any()).optional(),
});

/**
 * Validation schema for User Login
 */
export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email("Please provide a valid email address")
    .toLowerCase(),
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

/**
 * Validation schema for Forgot Password request
 */
export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email("Please provide a valid email address")
    .toLowerCase(),
});

/**
 * Validation schema for Reset Password request
 */
export const resetPasswordSchema = z.object({
  token: z
    .string({ required_error: "Reset token is required" })
    .trim()
    .min(1, "Reset token cannot be empty"),
  password: z
    .string({ required_error: "New password is required" })
    .min(6, "Password must be at least 6 characters long")
    .max(100, "Password cannot exceed 100 characters"),
});

/**
 * Validation schema for User Profile Update
 * Strictly prevents mass-assignment of privileged fields (e.g. role, password, email)
 */
export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters long")
      .max(60, "Name cannot exceed 60 characters")
      .optional(),
    phone: z.string().trim().max(30, "Phone number cannot exceed 30 characters").optional(),
    avatarUrl: z.string().trim().max(500, "Avatar URL cannot exceed 500 characters").optional(),
  })
  .strict();

/**
 * Validation schema for User Preferences Update
 * Explicitly whitelists allowed preference keys to prevent privilege escalation
 */
export const updatePreferencesSchema = z
  .object({
    onboardingCompleted: z.boolean().optional(),
    preferences: z.record(z.any()).optional(),
    dietaryExclusions: z.array(z.string().max(100)).max(50).optional(),
    allergies: z.array(z.string().max(100)).max(50).optional(),
    dietaryPreferences: z.array(z.string().max(100)).max(20).optional(),
    nutritionGoals: z.record(z.any()).optional(),
    appPreferences: z.record(z.any()).optional(),
    notifications: z.record(z.any()).optional(),
  })
  .strict();

/**
 * Validation schema for Password Change
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: "Current password is required" })
      .min(1, "Current password is required"),
    newPassword: z
      .string({ required_error: "New password is required" })
      .min(6, "New password must be at least 6 characters long")
      .max(100, "New password cannot exceed 100 characters"),
  })
  .strict();

/**
 * Validation schema for Account Deletion
 */
export const deleteAccountSchema = z
  .object({
    password: z
      .string({ required_error: "Password confirmation is required to delete your account" })
      .min(1, "Password confirmation is required"),
  })
  .strict();

