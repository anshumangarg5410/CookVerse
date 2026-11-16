import { z } from "zod";

export const getFoodLogQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .optional(),
});

export const addFoodLogItemBodySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  item: z.object({
    name: z.string().min(1, "Food name is required").max(200),
    brand: z.string().max(100).optional().default(""),
    mealType: z.enum(["breakfast", "lunch", "snacks", "dinner"], {
      errorMap: () => ({ message: "mealType must be breakfast, lunch, snacks, or dinner" }),
    }),
    servingSize: z.string().max(100).optional().default("1 serving"),
    quantity: z.number().min(0.01).max(100).optional().default(1),
    calories: z.number().min(0).max(20000),
    protein: z.number().min(0).max(1000).optional().default(0),
    carbs: z.number().min(0).max(1000).optional().default(0),
    fat: z.number().min(0).max(1000).optional().default(0),
    source: z
      .enum(["manual", "barcode", "custom_recipe", "ai_recipe", "saved_recipe"])
      .optional()
      .default("manual"),
    sourceId: z.string().nullable().optional(),
    imageUrl: z.string().optional().default(""),
    healthVerdict: z.enum(["healthy", "caution", "alert", "neutral"]).optional().default("neutral"),
    healthNotes: z.array(z.string()).optional().default([]),
  }),
});

export const updateFoodLogItemBodySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  quantity: z.number().min(0.01).max(100).optional(),
  calories: z.number().min(0).max(20000).optional(),
  protein: z.number().min(0).max(1000).optional(),
  carbs: z.number().min(0).max(1000).optional(),
  fat: z.number().min(0).max(1000).optional(),
  servingSize: z.string().max(100).optional(),
  mealType: z.enum(["breakfast", "lunch", "snacks", "dinner"]).optional(),
});

export const itemIdParamsSchema = z.object({
  itemId: z.string().min(1, "Item ID is required"),
});

export const deleteFoodLogQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
});
