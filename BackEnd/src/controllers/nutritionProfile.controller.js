import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.model.js";
import {
  AUTHORITATIVE_STANDARDS,
  getDefaultThresholds,
  calculateAdultBmi,
} from "../services/nutritionIntelligenceService.js";
import { expandIngredientExclusion } from "../services/geminiNutritionService.js";

/**
 * GET /api/user/nutrition-profile
 * Retrieves user's nutrition profile, configured thresholds, BMI, and authoritative guidelines.
 */
export const getNutritionProfile = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    throw ApiError.unauthorized("Authentication required to view nutrition profile.");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User account not found.");
  }

  const safe = user.toSafeObject();
  const profile = safe.nutritionProfile || {
    onboardingCompleted: false,
    age: null,
    sex: null,
    heightCm: null,
    currentWeightKg: null,
    targetWeightKg: null,
    weightLastUpdated: null,
    activityLevel: "Moderately Active",
    healthGoals: ["General healthy eating"],
    healthGoalsOther: "",
    dietaryPreferences: [],
    allergies: [],
    configuredThresholds: getDefaultThresholds(),
    thresholdVersion: 1,
  };

  // Compute Adult BMI
  const bmiAssessment = calculateAdultBmi({
    heightCm: profile.heightCm,
    weightKg: profile.currentWeightKg,
    age: profile.age,
    sex: profile.sex,
  });

  return ApiResponse.success(res, 200, "Nutrition profile retrieved successfully", {
    nutritionProfile: profile,
    bmiAssessment,
    authoritativeStandards: AUTHORITATIVE_STANDARDS,
    defaultThresholds: getDefaultThresholds(),
  });
});

/**
 * PUT /api/user/nutrition-profile
 * Updates user's nutrition profile, goals, biometric stats, and custom screening thresholds.
 */
export const updateNutritionProfile = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    throw ApiError.unauthorized("Authentication required to update nutrition profile.");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User account not found.");
  }

  const current = user.nutritionProfile || {};
  const defaults = getDefaultThresholds();
  const incoming = req.body || {};

  // Check if weight changed
  let weightLastUpdated = current.weightLastUpdated;
  if (
    incoming.currentWeightKg !== undefined &&
    incoming.currentWeightKg !== current.currentWeightKg &&
    incoming.currentWeightKg !== null
  ) {
    weightLastUpdated = new Date();
  }

  // Merge configured thresholds safely
  let updatedThresholds = current.configuredThresholds ? { ...current.configuredThresholds } : { ...defaults };
  if (incoming.configuredThresholds && typeof incoming.configuredThresholds === "object") {
    for (const [key, thresh] of Object.entries(incoming.configuredThresholds)) {
      if (defaults[key] && thresh && typeof thresh.value === "number") {
        updatedThresholds[key] = {
          ...defaults[key],
          ...(updatedThresholds[key] || {}),
          value: Math.round(thresh.value * 10) / 10,
          isCustomized: thresh.isCustomized ?? true,
        };
      }
    }
  }

  // Update nutritionProfile object
  user.nutritionProfile = {
    ...current,
    onboardingCompleted:
      incoming.onboardingCompleted !== undefined
        ? Boolean(incoming.onboardingCompleted)
        : current.onboardingCompleted ?? true,
    age: incoming.age !== undefined ? incoming.age : current.age,
    sex: incoming.sex !== undefined ? incoming.sex : current.sex,
    heightCm: incoming.heightCm !== undefined ? incoming.heightCm : current.heightCm,
    currentWeightKg: incoming.currentWeightKg !== undefined ? incoming.currentWeightKg : current.currentWeightKg,
    targetWeightKg: incoming.targetWeightKg !== undefined ? incoming.targetWeightKg : current.targetWeightKg,
    weightLastUpdated,
    activityLevel: incoming.activityLevel || current.activityLevel || "Moderately Active",
    healthGoals: Array.isArray(incoming.healthGoals) ? incoming.healthGoals : current.healthGoals || ["General healthy eating"],
    healthGoalsOther: incoming.healthGoalsOther !== undefined ? incoming.healthGoalsOther : current.healthGoalsOther || "",
    dietaryPreferences: Array.isArray(incoming.dietaryPreferences) ? incoming.dietaryPreferences : current.dietaryPreferences || [],
    allergies: Array.isArray(incoming.allergies) ? incoming.allergies : current.allergies || [],
    excludedIngredients: Array.isArray(incoming.excludedIngredients)
      ? incoming.excludedIngredients
      : current.excludedIngredients || [],
    configuredThresholds: updatedThresholds,
    thresholdVersion: (current.thresholdVersion || 1) + 1,
    lastUpdated: new Date(),
  };

  // Sync to root user fields for backwards compatibility with legacy preferences
  if (incoming.onboardingCompleted !== undefined) {
    user.onboardingCompleted = Boolean(incoming.onboardingCompleted);
  }
  if (Array.isArray(incoming.dietaryPreferences)) {
    user.dietaryPreferences = incoming.dietaryPreferences;
    user.preferences = user.preferences || {};
    user.preferences.dietaryPreference = incoming.dietaryPreferences[0] || null;
    user.markModified("preferences");
  }
  if (Array.isArray(incoming.allergies)) {
    user.preferences = user.preferences || {};
    user.preferences.allergies = incoming.allergies;
    user.markModified("preferences");
  }

  user.markModified("nutritionProfile");
  await user.save();

  const safe = user.toSafeObject();
  const bmiAssessment = calculateAdultBmi({
    heightCm: safe.nutritionProfile.heightCm,
    weightKg: safe.nutritionProfile.currentWeightKg,
    age: safe.nutritionProfile.age,
    sex: safe.nutritionProfile.sex,
  });

  return ApiResponse.success(res, 200, "Nutrition profile updated successfully", {
    nutritionProfile: safe.nutritionProfile,
    bmiAssessment,
    user: safe,
  });
});

/**
 * POST /api/user/nutrition-profile/reset-defaults
 * Restores user's screening thresholds to authoritative public-health reference defaults.
 */
export const resetThresholdDefaults = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    throw ApiError.unauthorized("Authentication required to reset thresholds.");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw ApiError.notFound("User account not found.");
  }

  const defaults = getDefaultThresholds();
  user.nutritionProfile = {
    ...(user.nutritionProfile || {}),
    configuredThresholds: defaults,
    thresholdVersion: ((user.nutritionProfile?.thresholdVersion || 1) + 1),
    lastUpdated: new Date(),
  };

  user.markModified("nutritionProfile");
  await user.save();

  const safe = user.toSafeObject();

  return ApiResponse.success(res, 200, "Nutritional screening thresholds reset to authoritative defaults.", {
    configuredThresholds: safe.nutritionProfile.configuredThresholds,
    nutritionProfile: safe.nutritionProfile,
  });
});

/**
 * POST /api/user/nutrition-profile/exclusions
 * Adds an excluded ingredient and automatically expands all hidden/chemical aliases using AI
 */
export const addExcludedIngredient = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required.");
  }

  const { ingredientName } = req.body;
  if (!ingredientName || !ingredientName.trim()) {
    throw ApiError.badRequest("Ingredient name is required.");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User account not found.");
  }

  const cleanName = ingredientName.trim();

  // Use Gemini AI to automatically expand all hidden forms, chemical names, and derivatives
  const aliases = await expandIngredientExclusion(cleanName);

  if (!user.nutritionProfile) user.nutritionProfile = {};
  if (!Array.isArray(user.nutritionProfile.excludedIngredients)) {
    user.nutritionProfile.excludedIngredients = [];
  }

  // Remove existing rule if same name
  user.nutritionProfile.excludedIngredients = user.nutritionProfile.excludedIngredients.filter(
    (e) => e.name.toLowerCase() !== cleanName.toLowerCase()
  );

  const newRule = {
    name: cleanName,
    expandedAliases: aliases,
    addedAt: new Date(),
  };

  user.nutritionProfile.excludedIngredients.unshift(newRule);
  user.markModified("nutritionProfile");
  await user.save();

  const safe = user.toSafeObject();
  return ApiResponse.success(
    res,
    201,
    `Added exclusion for '${cleanName}' with ${aliases.length} AI-expanded variants.`,
    {
      rule: newRule,
      excludedIngredients: safe.nutritionProfile.excludedIngredients,
      nutritionProfile: safe.nutritionProfile,
    }
  );
});

/**
 * DELETE /api/user/nutrition-profile/exclusions/:name
 * Removes an excluded ingredient rule
 */
export const removeExcludedIngredient = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw ApiError.unauthorized("Authentication required.");
  }

  const nameToRemove = decodeURIComponent(req.params.name || "").trim().toLowerCase();
  if (!nameToRemove) {
    throw ApiError.badRequest("Exclusion name parameter is required.");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound("User account not found.");
  }

  if (user.nutritionProfile && Array.isArray(user.nutritionProfile.excludedIngredients)) {
    user.nutritionProfile.excludedIngredients = user.nutritionProfile.excludedIngredients.filter(
      (e) => e.name.toLowerCase() !== nameToRemove
    );
    user.markModified("nutritionProfile");
    await user.save();
  }

  const safe = user.toSafeObject();
  return ApiResponse.success(res, 200, `Removed exclusion rule for '${nameToRemove}'.`, {
    excludedIngredients: safe.nutritionProfile.excludedIngredients,
    nutritionProfile: safe.nutritionProfile,
  });
});

export default {
  getNutritionProfile,
  updateNutritionProfile,
  resetThresholdDefaults,
  addExcludedIngredient,
  removeExcludedIngredient,
};
