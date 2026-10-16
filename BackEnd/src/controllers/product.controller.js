import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import {
  productService,
  parseAllergens,
  analyzeIngredients,
  evaluateDietary,
  determineOverallAssessment,
} from "../services/product.service.js";
import User from "../models/user.model.js";

/**
 * GET /api/products/barcode/:barcode
 * Looks up product details from Open Food Facts by barcode
 */
export const getProductByBarcode = asyncHandler(async (req, res) => {
  const { barcode } = req.params;

  if (!barcode || !barcode.trim()) {
    throw ApiError.badRequest("Barcode parameter is required");
  }

  const cleanBarcode = barcode.trim();

  // Basic validation: must be digits only and length 6 to 14
  if (!/^\d{6,14}$/.test(cleanBarcode)) {
    throw ApiError.badRequest("Invalid barcode format. Expected 6-14 numeric digits.");
  }

  const product = await productService.getProductByBarcode(cleanBarcode);

  if (!product) {
    return res.status(404).json({
      statusCode: 404,
      success: false,
      message: `No product found for barcode ${cleanBarcode} on Open Food Facts.`,
      data: { barcode: cleanBarcode },
    });
  }

  // Check if current user has saved this product (if authenticated)
  let isSaved = false;
  if (req.user && req.user.id) {
    try {
      const user = await User.findById(req.user.id);
      if (user && Array.isArray(user.savedProducts)) {
        isSaved = user.savedProducts.some(
          (p) => String(p.barcode) === cleanBarcode || String(p.id) === cleanBarcode
        );
      }
    } catch {}
  }

  return ApiResponse.success(res, 200, "Product details retrieved successfully", {
    product: {
      ...product,
      isSaved,
    },
  });
});

/**
 * POST /api/products/history
 * Records a scanned product into the authenticated user's scan history
 */
export const saveProductToHistory = asyncHandler(async (req, res) => {
  const { product } = req.body;
  if (!product || !product.barcode) {
    throw ApiError.badRequest("Valid product object with barcode is required");
  }

  if (!req.user || !req.user.id) {
    // For guest users, return 200 without saving
    return ApiResponse.success(res, 200, "Product scan recorded locally", {
      barcode: product.barcode,
    });
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  // Add to scanHistory array in user if field exists or update
  const historyItem = {
    barcode: product.barcode,
    name: product.name,
    brand: product.brand,
    imageUrl: product.imageUrl,
    scannedAt: new Date(),
  };

  // Push to user scanHistory (capped at 50 recent items)
  await User.findByIdAndUpdate(req.user.id, {
    $push: {
      scanHistory: {
        $each: [historyItem],
        $position: 0,
        $slice: 50,
      },
    },
  });

  return ApiResponse.success(res, 201, "Product saved to scan history", {
    item: historyItem,
  });
});

/**
 * POST /api/products/favorites
 * Toggles a product in the user's saved products list
 */
export const toggleProductFavorite = asyncHandler(async (req, res) => {
  const { product } = req.body;
  if (!product || !product.barcode) {
    throw ApiError.badRequest("Valid product object with barcode is required");
  }

  if (!req.user || !req.user.id) {
    throw ApiError.unauthorized("Authentication required to save favorites");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const savedList = user.savedProducts || [];
  const exists = savedList.some((p) => String(p.barcode) === String(product.barcode));

  if (exists) {
    // Remove
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { savedProducts: { barcode: String(product.barcode) } },
    });
    return ApiResponse.success(res, 200, "Product removed from favorites", {
      isSaved: false,
      barcode: product.barcode,
    });
  } else {
    // Add
    const favoriteItem = {
      barcode: product.barcode,
      name: product.name,
      brand: product.brand,
      quantity: product.quantity,
      imageUrl: product.imageUrl,
      savedAt: new Date(),
    };

    await User.findByIdAndUpdate(req.user.id, {
      $push: { savedProducts: favoriteItem },
    });

    return ApiResponse.success(res, 201, "Product added to favorites", {
      isSaved: true,
      barcode: product.barcode,
    });
  }
});

/**
 * GET /api/products/history
 * Retrieves the current authenticated user's scan history
 */
export const getScanHistory = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    return ApiResponse.success(res, 200, "Scan history retrieved", {
      history: [],
      total: 0,
    });
  }

  const user = await User.findById(req.user.id).select("scanHistory");
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const history = Array.isArray(user.scanHistory) ? user.scanHistory : [];

  return ApiResponse.success(res, 200, "Scan history retrieved successfully", {
    history,
    total: history.length,
  });
});

/**
 * DELETE /api/products/history/:barcode
 * Deletes a specific scan record from the user's scan history
 */
export const deleteScanHistoryItem = asyncHandler(async (req, res) => {
  const { barcode } = req.params;
  if (!barcode) {
    throw ApiError.badRequest("Barcode parameter is required");
  }

  if (!req.user || !req.user.id) {
    throw ApiError.unauthorized("Authentication required to manage history");
  }

  await User.findByIdAndUpdate(req.user.id, {
    $pull: { scanHistory: { barcode: String(barcode).trim() } },
  });

  return ApiResponse.success(res, 200, "Product scan removed from history", {
    barcode: String(barcode).trim(),
  });
});

/**
 * DELETE /api/products/history
 * Clears all scan history for the authenticated user
 */
export const clearScanHistory = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    throw ApiError.unauthorized("Authentication required to manage history");
  }

  await User.findByIdAndUpdate(req.user.id, {
    $set: { scanHistory: [] },
  });

  return ApiResponse.success(res, 200, "Scan history cleared successfully", {
    history: [],
  });
});

/**
 * GET /api/products/favorites
 * Retrieves user's saved/bookmarked products
 */
export const getSavedProducts = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    return ApiResponse.success(res, 200, "Saved products retrieved", {
      savedProducts: [],
    });
  }

  const user = await User.findById(req.user.id).select("savedProducts");
  const savedProducts = user?.savedProducts || [];

  return ApiResponse.success(res, 200, "Saved products retrieved successfully", {
    savedProducts,
    total: savedProducts.length,
  });
});

/**
 * POST /api/products/label-analysis
 * Analyzes ingredient text extracted from physical product labels or submitted by user
 */
export const analyzeIngredientLabel = asyncHandler(async (req, res) => {
  const { text, imageBase64 } = req.body;

  if (!text && !imageBase64) {
    throw ApiError.badRequest("Either ingredient label text or image is required");
  }

  // If text is provided, perform deep culinary & allergen analysis
  if (text && typeof text === "string" && text.trim().length > 0) {
    const cleanText = text.trim();
    const allergens = parseAllergens([], "", cleanText);
    const analysis = analyzeIngredients(cleanText, null);
    const dietary = evaluateDietary(cleanText, allergens, null);
    const overallAssessment = determineOverallAssessment(null, cleanText, analysis);

    return ApiResponse.success(res, 200, "Ingredient label analyzed successfully", {
      ingredientsText: cleanText,
      allergens,
      analysis,
      dietary,
      overallAssessment,
      source: "CookVerse Food Label Intelligence",
    });
  }

  // If only image was submitted without vision provider configured
  return res.status(200).json({
    statusCode: 200,
    success: true,
    message: "Image received. Please confirm or edit the ingredients text for precise analysis.",
    data: {
      ocrStatus: "manual_review_recommended",
      ingredientsText: "",
      note: "For best accuracy with curved packages, please verify or type the key ingredient list.",
    },
  });
});

