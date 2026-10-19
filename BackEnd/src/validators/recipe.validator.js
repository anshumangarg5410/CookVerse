import { z } from "zod";

/**
 * Validation schema for AI recipe generation
 */
export const generateRecipeSchema = z.object({
  ingredients: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Ingredient cannot be empty")
        .max(100, "Ingredient name cannot exceed 100 characters")
    )
    .min(1, "Please provide at least one ingredient to generate recipes")
    .max(30, "Too many ingredients specified (maximum 30)"),
  mealType: z.string().trim().max(50).optional(),
  timeLimit: z.union([z.string().trim().max(50), z.number()]).optional(),
  ingredientMode: z
    .enum(["strict", "use_only", "allow_additional", "flexible"])
    .optional()
    .default("strict"),
});
