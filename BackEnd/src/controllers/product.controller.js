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
import { assessProductWithProfile } from "../services/nutritionIntelligenceService.js";
import {
  extractPackagingLabel as geminiExtractLabel,
  askProductNutritionQuestion,
} from "../services/geminiNutritionService.js";
import { User, ScanHistory, SavedProduct } from "../models/index.js";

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

  // Check if current user has saved this product and get personalized profile
  let isSaved = false;
  let userNutritionProfile = null;
  if (req.user && req.user.id) {
    try {
      const [savedExists, user] = await Promise.all([
        SavedProduct.exists({ userId: req.user.id, barcode: cleanBarcode }),
        User.findById(req.user.id).select("nutritionProfile savedProducts").lean(),
      ]);

      if (savedExists) {
        isSaved = true;
      } else if (user && Array.isArray(user.savedProducts)) {
        isSaved = user.savedProducts.some(
          (p) => String(p.barcode) === cleanBarcode || String(p.id) === cleanBarcode
        );
      }

      if (user) {
        userNutritionProfile = user.nutritionProfile;
      }
    } catch {}
  }

  // Generate deterministic personalized nutrition intelligence assessment
  const personalizedAssessment = assessProductWithProfile({
    product,
    nutritionProfile: userNutritionProfile,
  });

  return ApiResponse.success(res, 200, "Product details retrieved successfully", {
    product: {
      ...product,
      isSaved,
      personalizedAssessment,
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

  const userId = req.user.id;
  const historyItem = {
    barcode: product.barcode,
    productName: product.name || product.productName || "",
    name: product.name || product.productName || "",
    brand: product.brand || "",
    imageUrl: product.imageUrl || product.image || "",
    image: product.image || product.imageUrl || "",
    nutritionalInformation: product.nutriments || product.nutritionalInformation || null,
    nutriscore: product.nutriscore || "",
    ingredients: product.ingredients || [],
    scanType: "barcode",
    scannedAt: new Date(),
  };

  // 1. Save to dedicated ScanHistory collection
  await ScanHistory.create({
    userId,
    ...historyItem,
  }).catch(() => {});

  // 2. Keep at most 50 recent items in ScanHistory for user
  const excessScans = await ScanHistory.find({ userId })
    .sort({ scannedAt: -1 })
    .skip(50)
    .select("_id")
    .lean();
  if (excessScans.length > 0) {
    const idsToDelete = excessScans.map((s) => s._id);
    await ScanHistory.deleteMany({ _id: { $in: idsToDelete } }).catch(() => {});
  }

  // 3. Synchronize user doc for legacy compatibility
  await User.findByIdAndUpdate(userId, {
    $push: {
      scanHistory: {
        $each: [historyItem],
        $position: 0,
        $slice: 50,
      },
    },
  }).catch(() => {});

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

  const userId = req.user.id;
  const barcode = String(product.barcode).trim();

  const existing = await SavedProduct.findOne({ userId, barcode });

  if (existing) {
    // Remove from SavedProduct collection
    await SavedProduct.deleteOne({ _id: existing._id });

    // Synchronize user doc
    await User.findByIdAndUpdate(userId, {
      $pull: { savedProducts: { barcode } },
    }).catch(() => {});

    return ApiResponse.success(res, 200, "Product removed from favorites", {
      isSaved: false,
      barcode,
    });
  } else {
    // Add to SavedProduct collection
    const favoriteItem = {
      userId,
      productId: barcode,
      barcode,
      productName: product.name || product.productName || "",
      name: product.name || product.productName || "",
      brand: product.brand || "",
      quantity: product.quantity || "",
      imageUrl: product.imageUrl || product.image || "",
      image: product.image || product.imageUrl || "",
      nutritionalInformation: product.nutritionalInformation || null,
      nutriscore: product.nutriscore || "",
      savedAt: new Date(),
    };

    await SavedProduct.create(favoriteItem).catch(() => {});

    // Synchronize user doc
    await User.findByIdAndUpdate(userId, {
      $push: { savedProducts: favoriteItem },
    }).catch(() => {});

    return ApiResponse.success(res, 201, "Product added to favorites", {
      isSaved: true,
      barcode,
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

  const userId = req.user.id;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 50);
  const skip = (page - 1) * limit;

  const [scanDocs, user, total] = await Promise.all([
    ScanHistory.find({ userId })
      .sort({ scannedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.findById(userId).select("scanHistory").lean(),
    ScanHistory.countDocuments({ userId }),
  ]);

  const history = (scanDocs && scanDocs.length > 0)
    ? scanDocs.map((s) => ({
        ...s,
        id: s._id ? String(s._id) : s.barcode,
      }))
    : (user?.scanHistory || []);

  return ApiResponse.success(res, 200, "Scan history retrieved successfully", {
    history,
    total: total || history.length,
    page,
    totalPages: Math.ceil((total || history.length) / limit),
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

  const userId = req.user.id;
  const cleanBarcode = String(barcode).trim();

  await Promise.all([
    ScanHistory.deleteMany({ userId, barcode: cleanBarcode }),
    User.findByIdAndUpdate(userId, {
      $pull: { scanHistory: { barcode: cleanBarcode } },
    }).catch(() => {}),
  ]);

  return ApiResponse.success(res, 200, "Product scan removed from history", {
    barcode: cleanBarcode,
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

  const userId = req.user.id;

  await Promise.all([
    ScanHistory.deleteMany({ userId }),
    User.findByIdAndUpdate(userId, {
      $set: { scanHistory: [] },
    }).catch(() => {}),
  ]);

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
      total: 0,
    });
  }

  const userId = req.user.id;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 50);
  const skip = (page - 1) * limit;

  const [productDocs, user, total] = await Promise.all([
    SavedProduct.find({ userId })
      .sort({ savedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.findById(userId).select("savedProducts").lean(),
    SavedProduct.countDocuments({ userId }),
  ]);

  const savedProducts = (productDocs && productDocs.length > 0)
    ? productDocs.map((p) => ({
        ...p,
        id: p.barcode || (p._id ? String(p._id) : undefined),
        isSaved: true,
      }))
    : (user?.savedProducts || []);

  return ApiResponse.success(res, 200, "Saved products retrieved successfully", {
    savedProducts,
    total: total || savedProducts.length,
    page,
    totalPages: Math.ceil((total || savedProducts.length) / limit),
  });
});

/**
 * POST /api/products/label-analysis
 * Analyzes ingredient text extracted from physical product labels or submitted by user.
 * Automatically utilizes Gemini Vision OCR when an image is uploaded.
 */
export const analyzeIngredientLabel = asyncHandler(async (req, res) => {
  const { text, imageBase64, mimeType } = req.body;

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

  // If image was submitted, invoke Gemini Vision OCR extraction
  if (imageBase64) {
    try {
      const extracted = await geminiExtractLabel({ imageBase64, mimeType });
      const ingredientsText = extracted.ingredientsText || "";
      const allergens = extracted.allergens?.length ? extracted.allergens : parseAllergens([], "", ingredientsText);
      const analysis = analyzeIngredients(ingredientsText, extracted.nutritionPer100g);
      const dietary = evaluateDietary(ingredientsText, allergens, extracted.nutritionPer100g);
      const overallAssessment = determineOverallAssessment(extracted.nutritionPer100g, ingredientsText, analysis);

      return ApiResponse.success(res, 200, "Image analyzed with Gemini Vision", {
        ingredientsText,
        allergens,
        analysis,
        dietary,
        overallAssessment,
        extractedNutrition: extracted.nutritionPer100g,
        source: extracted.source || "AI-assisted packaging extraction (Gemini Vision)",
        confidence: extracted.confidence,
        imageReadability: extracted.imageReadability,
      });
    } catch (err) {
      // Graceful fallback if AI vision is unavailable or rate limited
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
    }
  }

  return res.status(200).json({
    statusCode: 200,
    success: true,
    message: "Image received. Please confirm or edit the ingredients text for precise analysis.",
    data: {
      ocrStatus: "manual_review_recommended",
      ingredientsText: "",
    },
  });
});

/**
 * POST /api/products/assess
 * Evaluates a product deterministically against the user's active nutrition profile
 */
export const assessProduct = asyncHandler(async (req, res) => {
  const { product, customServingGrams, nutritionProfile } = req.body;

  if (!product) {
    throw ApiError.badRequest("Product data is required for evaluation");
  }

  let activeProfile = nutritionProfile;
  if (!activeProfile && req.user && req.user.id) {
    try {
      const user = await User.findById(req.user.id);
      if (user && user.nutritionProfile) {
        activeProfile = user.nutritionProfile;
      }
    } catch {}
  }

  const assessment = assessProductWithProfile({
    product,
    nutritionProfile: activeProfile,
    customServingGrams,
  });

  return ApiResponse.success(res, 200, "Nutritional assessment generated successfully", {
    assessment,
  });
});

/**
 * POST /api/products/extract-label
 * Uses Gemini Vision on packaging images to extract label text, ingredients, and nutrition facts.
 * Marked as unverified AI data; missing fields remain null.
 */
export const extractPackagingLabel = asyncHandler(async (req, res) => {
  const { imageBase64, mimeType } = req.body;

  if (!imageBase64) {
    throw ApiError.badRequest("Base64 packaging image is required for label extraction.");
  }

  try {
    const extractedData = await geminiExtractLabel({ imageBase64, mimeType });

    // Synthesize structured product
    const synthesizedProduct = {
      barcode: "AI-LABEL-" + Math.floor(100000 + Math.random() * 900000),
      name: extractedData.productName || "Extracted Packaging Label",
      brand: extractedData.brand || "AI Vision Extraction",
      imageUrl: imageBase64.startsWith("data:") ? imageBase64 : `data:${mimeType || "image/jpeg"};base64,${imageBase64}`,
      servingSize: extractedData.servingSize || "per 100 g",
      source: "AI-assisted packaging extraction (Gemini Vision)",
      isVerified: false,
      ingredientsText: extractedData.ingredientsText,
      ingredients: extractedData.ingredientsText,
      allergens: extractedData.allergens || [],
      labels: extractedData.labels || [],
      nutritionPer100g: extractedData.nutritionPer100g || {},
      confidence: extractedData.confidence,
      imageReadability: extractedData.imageReadability,
      extractionNotes: extractedData.extractionNotes,
    };

    // Evaluate against user profile if authenticated
    let userProfile = null;
    if (req.user && req.user.id) {
      try {
        const user = await User.findById(req.user.id);
        userProfile = user?.nutritionProfile;
      } catch {}
    }

    const assessment = assessProductWithProfile({
      product: synthesizedProduct,
      nutritionProfile: userProfile,
    });

    return ApiResponse.success(res, 200, "Packaging label extracted successfully via AI Vision", {
      product: {
        ...synthesizedProduct,
        personalizedAssessment: assessment,
      },
      extraction: extractedData,
    });
  } catch (err) {
    return res.status(200).json({
      statusCode: 200,
      success: false,
      message: err.message || "Could not read nutritional panel from image. Please ensure photo is clear and well-lit.",
      data: {
        ocrStatus: "unreadable_or_failed",
        errorDetails: err.message,
      },
    });
  }
});

/**
 * POST /api/products/ask-nutrition
 * Answers food and nutrition questions about a scanned product using Gemini
 */
export const askProductNutrition = asyncHandler(async (req, res) => {
  const { product, userQuestion, healthGoals, chatHistory } = req.body;

  if (!product || !userQuestion) {
    throw ApiError.badRequest("Product details and question are required.");
  }

  let activeGoals = Array.isArray(healthGoals) ? healthGoals : [];
  if (activeGoals.length === 0 && req.user && req.user.id) {
    try {
      const user = await User.findById(req.user.id);
      if (user?.nutritionProfile?.healthGoals) {
        activeGoals = user.nutritionProfile.healthGoals;
      }
    } catch {}
  }

  const result = await askProductNutritionQuestion({
    product,
    userQuestion,
    healthGoals: activeGoals,
    chatHistory: Array.isArray(chatHistory) ? chatHistory : [],
  });

  return ApiResponse.success(res, 200, "Nutrition answer generated", result);
});


