import { z } from "zod";

/**
 * Validation schema for route barcode parameter
 */
export const barcodeParamSchema = z.object({
  barcode: z
    .string({ required_error: "Barcode parameter is required" })
    .trim()
    .regex(/^\d{6,14}$/, "Invalid barcode format. Expected 6-14 numeric digits."),
});

/**
 * Validation schema for saving scanned product into history
 */
export const productHistorySchema = z.object({
  product: z
    .object({
      barcode: z.union([z.string(), z.number()], {
        required_error: "Product barcode is required",
      }).transform(String),
      name: z.string().trim().max(300).optional(),
      brand: z.string().trim().max(200).optional(),
      imageUrl: z.string().trim().max(2000).optional(),
    })
    .passthrough(),
});

/**
 * Validation schema for bookmarking product to favorites
 */
export const productFavoriteSchema = z.object({
  product: z
    .object({
      barcode: z.union([z.string(), z.number()], {
        required_error: "Product barcode is required",
      }).transform(String),
      name: z.string().trim().max(300).optional(),
      brand: z.string().trim().max(200).optional(),
      quantity: z.string().trim().max(100).optional(),
      imageUrl: z.string().trim().max(2000).optional(),
    })
    .passthrough(),
});

export const labelAnalysisSchema = z
  .object({
    text: z.string().max(10000, "Text exceeds maximum allowed length of 10,000 characters").optional(),
    imageBase64: z.string().max(10000000, "Image payload exceeds maximum allowed size of 10MB").optional(),
  })
  .refine((data) => (data.text && data.text.trim()) || data.imageBase64, {
    message: "Either ingredient label text or image is required",
  });

/**
 * Validation schema for personalized product nutrition assessment
 */
export const productAssessmentSchema = z.object({
  product: z
    .object({
      barcode: z.union([z.string(), z.number()]).transform(String).optional(),
      name: z.string().optional(),
      brand: z.string().optional(),
      servingSize: z.string().nullable().optional(),
      nutritionPer100g: z.record(z.any()).optional(),
      nutriments: z.record(z.any()).optional(),
      ingredientsText: z.string().nullable().optional(),
      ingredients: z.string().nullable().optional(),
      allergens: z.array(z.string()).optional(),
    })
    .passthrough(),
  customServingGrams: z.number().positive().max(5000).nullable().optional(),
  nutritionProfile: z.record(z.any()).optional(),
});

/**
 * Validation schema for AI packaging label extraction via Gemini Vision
 */
export const packagingLabelExtractionSchema = z.object({
  imageBase64: z.string({ required_error: "Base64 packaging image is required" }).min(20),
  mimeType: z.string().optional(),
});

/**
 * Validation schema for asking food nutrition questions via Gemini
 */
export const nutritionQuestionSchema = z.object({
  product: z
    .object({
      name: z.string().optional(),
      brand: z.string().optional(),
      servingSize: z.string().nullable().optional(),
      nutritionPer100g: z.record(z.any()).optional(),
      ingredientsText: z.string().nullable().optional(),
      allergens: z.array(z.string()).optional(),
    })
    .passthrough(),
  userQuestion: z.string({ required_error: "Question is required" }).trim().min(2).max(1000),
  healthGoals: z.array(z.string()).optional(),
});
