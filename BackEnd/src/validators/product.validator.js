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

/**
 * Validation schema for ingredient label analysis
 */
export const labelAnalysisSchema = z
  .object({
    text: z.string().max(10000, "Text exceeds maximum allowed length of 10,000 characters").optional(),
    imageBase64: z.string().max(2000000, "Image payload exceeds maximum allowed size").optional(),
  })
  .refine((data) => (data.text && data.text.trim()) || data.imageBase64, {
    message: "Either ingredient label text or image is required",
  });
