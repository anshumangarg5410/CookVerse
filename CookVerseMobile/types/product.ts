/**
 * Product Scanner Types for CookVerse Mobile
 * Normalized from Open Food Facts API v2
 */

export interface ProductNutriments {
  energy: number | null;
  protein: number | null;
  carbohydrates: number | null;
  sugars: number | null;
  fat: number | null;
  saturatedFat: number | null;
  fiber: number | null;
  salt: number | null;
  sodium: number | null;
}

export interface ProductWarning {
  id: string;
  title: string;
  description: string;
  level: "warning" | "success" | "info";
}

export interface ProductAnalysis {
  addedSugar: boolean;
  containsGluten: boolean;
  artificialColours: boolean;
  warnings: ProductWarning[];
}

export interface DietaryItem {
  status: "likely_suitable" | "not_suitable" | "unknown" | "moderate";
  label: string;
  reason?: string;
}

export interface ProductDietary {
  vegetarian: DietaryItem;
  vegan: DietaryItem;
  glutenFree: DietaryItem;
  dairyFree: DietaryItem;
  lowSugar: DietaryItem;
}

export interface ProductAssessment {
  level: "moderate" | "suitable" | "caution" | "unknown";
  title: string;
  description: string;
}

export interface ScannedProduct {
  barcode: string;
  name: string;
  brand: string;
  quantity?: string | null;
  imageUrl?: string | null;
  source: string;
  nutriments: ProductNutriments;
  ingredientsText?: string | null;
  allergens: string[];
  analysis: ProductAnalysis;
  dietary: ProductDietary;
  overallAssessment: ProductAssessment;
  isSaved?: boolean;
}
