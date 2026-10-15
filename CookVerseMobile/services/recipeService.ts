import { Recipe, DayPlan, UserProfile } from "../types";
import { MOCK_RECIPES, MOCK_WEEKLY_PLAN, MOCK_USER_PROFILE } from "../data/mockData";

/**
 * Recipe Service (Mock Layer)
 * 
 * NOTE FOR BEGINNERS:
 * Currently, this service returns local mock data and simulates network delay.
 * When you are ready to connect your live backend, simply replace the internal
 * mock returns with `fetch('http://YOUR_BACKEND_IP:5000/api/recipes/...')`.
 */

let cachedCustomRecipes: Recipe[] = [];

export const recipeService = {
  setCustomRecipes(recipes: Recipe[]) {
    cachedCustomRecipes = recipes;
  },

  addCustomRecipe(recipe: Recipe) {
    cachedCustomRecipes = [recipe, ...cachedCustomRecipes.filter((r) => String(r.id) !== String(recipe.id))];
  },

  /**
   * Simulates AI Recipe Generation from user input ingredients.
   * e.g., "Paneer, tomatoes, onions"
   */
  async generateRecipeFromIngredients(ingredientsInput: string): Promise<Recipe> {
    // Simulate brief AI processing delay (1.2 seconds)
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const inputLower = ingredientsInput.toLowerCase();
    
    // Check if user entered common ingredients like paneer/tomato/onion
    const hasPaneer = inputLower.includes("paneer");
    const hasSalmon = inputLower.includes("salmon") || inputLower.includes("fish");
    const hasEgg = inputLower.includes("egg") || inputLower.includes("avocado");

    if (hasSalmon) {
      return {
        ...MOCK_RECIPES[1],
        id: `gen-${Date.now()}`,
        title: "Chef AI: Crispy Citrus Glazed Salmon",
        description: `Custom generated recipe highlighting your fresh ${ingredientsInput}. Balanced with heart-healthy omega-3s.`,
      };
    }

    if (hasEgg) {
      return {
        ...MOCK_RECIPES[2],
        id: `gen-${Date.now()}`,
        title: "Chef AI: Golden Herb Scramble & Toast",
        description: `Wholesome, quick breakfast tailored from your ingredients: ${ingredientsInput}.`,
      };
    }

    // Default or Paneer-based generation
    return {
      ...MOCK_RECIPES[0],
      id: `gen-${Date.now()}`,
      title: hasPaneer ? "Chef AI: Spiced Paneer & Tomato Medley" : "Chef AI: Garden Harvest Skillet",
      description: `Personalized AI recipe crafted around: ${ingredientsInput}. High protein and rich in antioxidants.`,
    };
  },

  /**
   * Fetch all recipes for catalog
   */
  async getRecipes(): Promise<Recipe[]> {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return [...cachedCustomRecipes, ...MOCK_RECIPES];
  },

  /**
   * Fetch a single recipe by its ID
   */
  async getRecipeById(id: string): Promise<Recipe | undefined> {
    const foundMock = MOCK_RECIPES.find((r) => String(r.id) === String(id));
    if (foundMock) return foundMock;

    const foundCustom = cachedCustomRecipes.find((r) => String(r.id) === String(id));
    if (foundCustom) return foundCustom;

    return undefined;
  },

  /**
   * Search and filter recipes
   */
  async searchRecipes(query: string, category?: string): Promise<Recipe[]> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    let results = [...MOCK_RECIPES];

    if (category && category !== "All") {
      results = results.filter((r) => r.category.toLowerCase() === category.toLowerCase());
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      results = results.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return results;
  },

  /**
   * Fetch the 7-day meal planner
   */
  async getWeeklyMealPlan(): Promise<DayPlan[]> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return [...MOCK_WEEKLY_PLAN];
  },

  /**
   * Fetch user profile
   */
  async getUserProfile(): Promise<UserProfile> {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return { ...MOCK_USER_PROFILE };
  },
};
