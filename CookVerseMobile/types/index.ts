export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Ingredient {
  id: string;
  name: string;
  amount: string;
}

export interface InstructionStep {
  stepNumber: number;
  instruction: string;
  durationMinutes?: number;
}

export interface Recipe {
  id: string;
  title: string;
  name?: string;
  mealId?: string;
  description: string;
  imageUrl: string;
  thumbnail?: string;
  image?: string;
  cookTimeMinutes: number;
  prepTimeMinutes: number;
  calories: number;
  servings: number;
  difficulty: Difficulty;
  category: string;
  cuisine?: string;
  area?: string;
  tags: string[];
  ingredients: Ingredient[];
  instructions: InstructionStep[];
  rawInstructions?: string;
  sourceUrl?: string;
  youtubeUrl?: string;
  dietaryLabel?: string;
  dietary?: {
    isVegetarian?: boolean;
    isVegan?: boolean;
    isDairyFree?: boolean;
    isEggFree?: boolean;
    isGlutenFree?: boolean;
    isNutFree?: boolean;
    label?: string;
  };
  isExternal?: boolean;
  provider?: string;
  aiChefTip?: string;
  isSaved?: boolean;
  isUserCreated?: boolean;
  time?: string;
  localAsset?: any;
  createdBy?: string;
  createdAt?: string;
}

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface MealSlotItem {
  id: string;
  recipeId: string;
  recipeTitle: string;
  calories: number;
  cookTimeMinutes: number;
  imageUrl: string;
}

export interface DayPlan {
  dayName: string; // e.g. "Mon"
  dayFull: string; // e.g. "Monday"
  dateFormatted: string; // e.g. "Oct 16"
  meals: {
    breakfast: MealSlotItem;
    lunch: MealSlotItem;
    dinner: MealSlotItem;
    snack?: MealSlotItem;
  };
  totalCalories: number;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  tier: string;
  recipesGenerated: number;
  dietaryPreferences: string[];
  dietaryExclusions?: string[];
  allergies: string[];
}

export * from "./product";
