import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import openFoodFactsService from "../services/openFoodFactsService.js";
import { assessProductWithProfile } from "../services/nutritionIntelligenceService.js";
import User from "../models/user.model.js";

/**
 * GET /api/scanner/barcode/:barcode
 * Looks up product details from Open Food Facts API v3 by barcode.
 * Validates barcode format, extracts normalized product, ingredient, and per-100g nutrition info.
 */
export const getProductByBarcode = asyncHandler(async (req, res) => {
  const { barcode } = req.params;

  if (!barcode || typeof barcode !== "string" || !barcode.trim()) {
    return res.status(400).json({
      statusCode: 400,
      success: false,
      message: "Barcode parameter is required.",
    });
  }

  const cleanBarcode = barcode.trim();

  // Validate barcode: must consist of 6 to 14 numeric digits
  if (!/^\d{6,14}$/.test(cleanBarcode)) {
    return res.status(400).json({
      statusCode: 400,
      success: false,
      message: "Invalid barcode. Barcode must contain 6 to 14 numeric digits.",
    });
  }

  let product;
  try {
    product = await openFoodFactsService.getProductByBarcode(cleanBarcode);
  } catch (err) {
    if (err.isExternalFailure || err.statusCode === 502) {
      return res.status(502).json({
        statusCode: 502,
        success: false,
        message: "External product API failure. Open Food Facts is currently unavailable.",
      });
    }

    // Log internal error safely on the server without exposing to client
    console.error("[scannerController] Unexpected error:", err);
    return res.status(500).json({
      statusCode: 500,
      success: false,
      message: "An unexpected error occurred while looking up product details.",
    });
  }

  if (!product) {
    return res.status(404).json({
      statusCode: 404,
      success: false,
      message: `Product not found for barcode ${cleanBarcode} on Open Food Facts.`,
      data: { barcode: cleanBarcode },
    });
  }

  // Check if current user has bookmarked this product (if authenticated) and fetch profile
  let isSaved = false;
  let userNutritionProfile = null;
  if (req.user && req.user.id) {
    try {
      const user = await User.findById(req.user.id);
      if (user) {
        if (Array.isArray(user.savedProducts)) {
          isSaved = user.savedProducts.some(
            (p) => String(p.barcode) === cleanBarcode || String(p.id) === cleanBarcode
          );
        }
        userNutritionProfile = user.nutritionProfile;
      }
    } catch {
      // Non-critical check; continue without failing
    }
  }

  // Calculate personalized nutrition assessment
  const personalizedAssessment = assessProductWithProfile({
    product,
    nutritionProfile: userNutritionProfile,
  });

  const enrichedProduct = {
    ...product,
    isSaved,
    personalizedAssessment,
  };

  return ApiResponse.success(res, 200, "Product details retrieved successfully", {
    product: enrichedProduct,
    ...enrichedProduct,
  });
});

export default {
  getProductByBarcode,
};
