import { z } from "zod";

/**
 * Validation schema for full shopping list update
 */
export const updateShoppingListSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.union([z.string(), z.number()]).transform(String),
        name: z.string().trim().min(1, "Item name cannot be empty").max(200),
        category: z.string().trim().max(100).optional(),
        checked: z.boolean().optional(),
      }).passthrough()
    )
    .max(500, "Shopping list exceeds maximum capacity of 500 items"),
});

/**
 * Validation schema for adding a single shopping list item
 */
export const addShoppingItemSchema = z.object({
  name: z
    .string({ required_error: "Item name is required" })
    .trim()
    .min(1, "Item name is required")
    .max(200, "Item name cannot exceed 200 characters"),
  category: z.string().trim().max(100).optional(),
});

/**
 * Validation schema for updating a single shopping list item
 */
export const updateShoppingItemSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  category: z.string().trim().max(100).optional(),
  checked: z.boolean().optional(),
});

/**
 * Validation schema for full saved recipes update
 */
export const updateSavedRecipesSchema = z.object({
  recipes: z
    .array(
      z.object({
        id: z.union([z.string(), z.number()]).transform(String),
      }).passthrough()
    )
    .max(500, "Saved recipes list exceeds maximum capacity of 500 items"),
});

/**
 * Validation schema for toggling saved recipe
 */
export const toggleSavedRecipeSchema = z.object({
  recipe: z.object({
    id: z.union([z.string(), z.number()], {
      required_error: "Recipe ID is required",
    }),
  }).passthrough(),
});

/**
 * Validation schema for creating a user custom recipe
 */
export const createCustomRecipeSchema = z
  .object({
    title: z.string().trim().max(200).optional(),
    name: z.string().trim().max(200).optional(),
    description: z.string().trim().max(3000).optional(),
    prepTime: z.string().trim().max(50).optional(),
    cookTime: z.string().trim().max(50).optional(),
    time: z.string().trim().max(50).optional(),
    servings: z.union([z.number(), z.string().trim()]).optional(),
    category: z.string().trim().max(100).optional(),
    cuisine: z.string().trim().max(100).optional(),
    tags: z.array(z.string().trim().max(50)).max(30).optional(),
    dietaryTags: z.array(z.string().trim().max(50)).max(30).optional(),
    ingredients: z.union([z.array(z.any()), z.string()]).optional(),
    instructions: z.union([z.array(z.any()), z.string()]).optional(),
    imageUrl: z.string().trim().max(2000).optional(),
    image: z.string().trim().max(2000).optional(),
    calories: z.union([z.number(), z.string().trim()]).optional(),
    protein: z.union([z.number(), z.string().trim()]).optional(),
    collection: z.string().trim().max(100).optional(),
    isFavorite: z.boolean().optional(),
    isImported: z.boolean().optional(),
    sourceUrl: z.string().trim().max(2000).optional(),
  })
  .refine((data) => (data.title && data.title.trim()) || (data.name && data.name.trim()), {
    message: "Recipe title or name is required",
  });

/**
 * Validation schema for updating a user custom recipe
 */
export const updateCustomRecipeSchema = z.object({
  title: z.string().trim().max(200).optional(),
  name: z.string().trim().max(200).optional(),
  description: z.string().trim().max(3000).optional(),
  prepTime: z.string().trim().max(50).optional(),
  cookTime: z.string().trim().max(50).optional(),
  time: z.string().trim().max(50).optional(),
  servings: z.union([z.number(), z.string().trim()]).optional(),
  category: z.string().trim().max(100).optional(),
  cuisine: z.string().trim().max(100).optional(),
  tags: z.array(z.string().trim().max(50)).max(30).optional(),
  dietaryTags: z.array(z.string().trim().max(50)).max(30).optional(),
  ingredients: z.union([z.array(z.any()), z.string()]).optional(),
  instructions: z.union([z.array(z.any()), z.string()]).optional(),
  imageUrl: z.string().trim().max(2000).optional(),
  image: z.string().trim().max(2000).optional(),
  calories: z.union([z.number(), z.string().trim()]).optional(),
  protein: z.union([z.number(), z.string().trim()]).optional(),
  collection: z.string().trim().max(100).optional(),
  isFavorite: z.boolean().optional(),
  isImported: z.boolean().optional(),
  sourceUrl: z.string().trim().max(2000).optional(),
});

/**
 * Validation schema for creating a recipe collection
 */
export const createCollectionSchema = z.object({
  name: z
    .string({ required_error: "Collection name is required" })
    .trim()
    .min(1, "Collection name cannot be empty")
    .max(60, "Collection name cannot exceed 60 characters"),
});

/**
 * Validation schema for importing recipe from URL
 */
export const importRecipeSchema = z.object({
  url: z
    .string({ required_error: "URL is required" })
    .trim()
    .url("A valid HTTP or HTTPS URL is required")
    .max(2000, "URL cannot exceed 2000 characters"),
});

/**
 * Validation schema for meal plan update
 */
export const updateMealPlanSchema = z.object({
  mealPlan: z.record(z.any(), {
    required_error: "Meal plan object is required",
  }),
});
