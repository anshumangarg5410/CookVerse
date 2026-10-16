import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { productService } from "../services/product.service.js";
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
