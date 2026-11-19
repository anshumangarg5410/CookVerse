import { z } from "zod";

/**
 * Validator schema for updating user's nutrition profile and thresholds
 */
export const updateNutritionProfileSchema = z.object({
  onboardingCompleted: z.boolean().optional(),
  age: z.number().int().min(1, "Age must be at least 1").max(120, "Age cannot exceed 120").nullable().optional(),
  sex: z.enum(["male", "female", "other", "prefer_not_to_say"]).nullable().optional(),
  heightCm: z.number().min(30, "Height must be at least 30 cm").max(300, "Height cannot exceed 300 cm").nullable().optional(),
  currentWeightKg: z.number().min(10, "Weight must be at least 10 kg").max(500, "Weight cannot exceed 500 kg").nullable().optional(),
  targetWeightKg: z.number().min(10, "Target weight must be at least 10 kg").max(500, "Target weight cannot exceed 500 kg").nullable().optional(),
  activityLevel: z
    .enum(["Sedentary", "Lightly Active", "Moderately Active", "Very Active", "Extra Active"])
    .optional(),
  healthGoals: z.array(z.string().trim().max(100)).max(20).optional(),
  healthGoalsOther: z.string().trim().max(300).optional(),
  dietaryPreferences: z.array(z.string().trim().max(50)).max(20).optional(),
  allergies: z.array(z.string().trim().max(50)).max(30).optional(),
  excludedIngredients: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        expandedAliases: z.array(z.string()).optional().default([]),
        addedAt: z.union([z.string(), z.date()]).optional(),
      })
    )
    .optional(),
  configuredThresholds: z
    .record(
      z.object({
        value: z.number().min(0, "Threshold value cannot be negative").max(100000, "Threshold value exceeds realistic maximum"),
        isCustomized: z.boolean().optional(),
      })
    )
    .optional(),
});

/**
 * Validator schema for adding an ingredient exclusion (with automatic AI expansion)
 */
export const addExclusionSchema = z.object({
  ingredientName: z
    .string({ required_error: "Ingredient name is required" })
    .trim()
    .min(1, "Ingredient name cannot be empty")
    .max(100, "Ingredient name cannot exceed 100 characters"),
});
