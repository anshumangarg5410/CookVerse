import { z } from "zod";

/**
 * Validation schema for AI recipe generation requests
 */
export const aiGenerateRecipeSchema = z
  .object({
    ingredients: z
      .array(
        z
          .string()
          .trim()
          .min(1, "Ingredient cannot be empty")
          .max(100, "Ingredient name cannot exceed 100 characters")
      )
      .max(30, "Maximum 30 ingredients allowed")
      .optional()
      .default([]),
    ingredientMode: z
      .enum(["strict", "use_only", "allow_additional", "flexible"])
      .optional()
      .default("strict"),
    dietaryPreference: z.string().trim().max(50).optional().nullable(),
    dietaryPreferences: z.array(z.string().trim().max(50)).optional(),
    mealType: z.string().trim().max(50).optional().nullable(),
    cookingTime: z
      .union([
        z.number().int().min(1).max(360),
        z.string().transform((val) => {
          const num = parseInt(val, 10);
          return isNaN(num) ? undefined : num;
        }),
      ])
      .optional()
      .nullable(),
    servings: z
      .union([
        z.number().int().min(1).max(50),
        z.string().transform((val) => {
          const num = parseInt(val, 10);
          return isNaN(num) ? 2 : num;
        }),
      ])
      .optional()
      .nullable(),
    customInstructions: z.string().trim().max(1000).optional().nullable(),
    prompt: z.string().trim().max(1000).optional().nullable(),
  })
  .refine(
    (data) => {
      const hasIngredients = Array.isArray(data.ingredients) && data.ingredients.length > 0;
      const hasPrompt = Boolean(data.prompt && data.prompt.trim());
      const hasCustom = Boolean(data.customInstructions && data.customInstructions.trim());
      return hasIngredients || hasPrompt || hasCustom;
    },
    {
      message: "Please specify at least one ingredient or custom instructions to generate a recipe.",
      path: ["ingredients"],
    }
  );

/**
 * Validation schema for saving an AI-generated recipe
 */
export const aiSaveRecipeSchema = z.object({
  recipe: z.object({
    id: z.string().min(1, "Recipe ID is required"),
    title: z.string().min(1, "Recipe title is required"),
    description: z.string().optional().default(""),
    ingredients: z
      .array(
        z.union([
          z.object({
            name: z.string().min(1),
            quantity: z.union([z.number(), z.string(), z.null()]).optional(),
            unit: z.string().optional().default(""),
            amount: z.string().optional(),
          }),
          z.string(),
        ])
      )
      .min(1, "At least one ingredient is required"),
    instructions: z
      .union([
        z.array(z.string()),
        z.array(
          z.object({
            stepNumber: z.number().optional(),
            instruction: z.string(),
          })
        ),
        z.string(),
      ]),
    preparationTimeMinutes: z.number().optional(),
    cookingTimeMinutes: z.number().optional(),
    servings: z.number().optional(),
    nutritionPerServing: z.record(z.any()).optional(),
    dietaryTags: z.array(z.string()).optional(),
  }),
});

/**
 * Validation schema for AI food nutrition estimation
 */
export const aiEstimateNutritionSchema = z.object({
  foodName: z
    .string({ required_error: "Food name is required" })
    .trim()
    .min(1, "Food name cannot be empty")
    .max(150, "Food name cannot exceed 150 characters"),
  servingSize: z.string().trim().max(100).optional().default("1 serving"),
  brand: z.string().trim().max(100).optional().default(""),
});
