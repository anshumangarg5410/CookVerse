/**
 * Product Scanner Types for CookVerse Mobile
 * Normalized from Open Food Facts API & CookVerse Backend
 */

export interface ProductNutriments {
  energy: number | null;
  protein: number | null;
  carbohydrates: number | null;
  sugars: number | null;
  fat: number | null;
  saturatedFat: number | null;
  transFat?: number | null;
  fiber: number | null;
  salt: number | null;
  sodium: number | null;
}

export interface NutritionPer100g {
  calories: number | null;
  protein: number | null;
  carbohydrates: number | null;
  sugar: number | null;
  totalFat: number | null;
  saturatedFat: number | null;
  transFat: number | null;
  fibre: number | null;
  sodium: number | null;
  salt: number | null;
}

export interface ProductWarning {
  id: string;
  title: string;
  description: string;
  level: "warning" | "success" | "info";
}

export interface ProductAnalysis {
  addedSugar?: boolean;
  containsGluten?: boolean;
  artificialColours?: boolean;
  warnings?: ProductWarning[];
}

export interface DietaryItem {
  status: "likely_suitable" | "not_suitable" | "unknown" | "moderate" | "suitable";
  label: string;
  reason?: string;
}

export interface ProductDietary {
  vegetarian?: DietaryItem;
  vegan?: DietaryItem;
  glutenFree?: DietaryItem;
  dairyFree?: DietaryItem;
  lowSugar?: DietaryItem;
}

export interface ProductAssessment {
  level: "moderate" | "suitable" | "caution" | "unknown" | "good";
  title: string;
  description: string;
}

export interface ProductHistoryItem {
  barcode: string;
  name?: string;
  productName?: string;
  brand?: string;
  imageUrl?: string | null;
  scannedAt?: string | Date;
}

export interface NutrientClassification {
  name: string;
  status: "Low" | "Moderate" | "High" | "Unknown";
  unit: string;
  per100g: number | null;
  perServing: number | null;
  servingGrams: number;
  basis: string;
  configuredThreshold: number;
  isCustomized: boolean;
  authorityReference: string;
  explanation: string;
  authoritativeNote?: string;
}

export interface PersonalizedAssessment {
  userGoals: string[];
  dietaryPreferences: string[];
  allergensAvoided: string[];
  verificationStatus: string;
  isVerified: boolean;
  servingInfo: {
    servingGrams: number;
    manufacturerServing: string;
    isCustomServing: boolean;
    perServing: any;
  };
  summary: string;
  classifications: Record<string, NutrientClassification>;
  ingredientsAnalysis: {
    ingredientsCount: number;
    highlights: Array<{
      type: string;
      ingredient: string;
      relatedGoal: string;
      explanation: string;
    }>;
  };
  sugarGuidance: {
    rule: string;
    targetGrams: number;
    explanation: string;
  };
  disclaimer: string;
}

export interface ScannedProduct {
  barcode: string;
  name: string;
  productName?: string;
  brand: string;
  quantity?: string | null;
  servingSize?: string | null;
  imageUrl?: string | null;
  source?: string;
  isVerified?: boolean;
  confidence?: string;
  nutritionPer100g?: NutritionPer100g;
  nutriments?: ProductNutriments;
  ingredients?: string | null;
  ingredientsText?: string | null;
  allergens?: string[];
  labels?: string[];
  categories?: string[];
  analysis?: ProductAnalysis;
  dietary?: ProductDietary;
  overallAssessment?: ProductAssessment;
  personalizedAssessment?: PersonalizedAssessment | null;
  isSaved?: boolean;
  scannedAt?: string | Date;
  novaGroup?: number | null;
}


