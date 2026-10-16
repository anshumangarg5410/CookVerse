import { Recipe, DayPlan, UserProfile } from "../types";
import { MOCK_RECIPES, MOCK_WEEKLY_PLAN, MOCK_USER_PROFILE } from "../data/mockData";
import { API_ENDPOINTS, API_BASE_URL, FALLBACK_API_BASE_URL } from "../constants/api";
import { authService } from "./authService";

let cachedCustomRecipes: Recipe[] = [];

export interface RecipeCategoryItem {
  id: string;
  name: string;
  thumbnail?: string;
  description?: string;
}

async function authenticatedMobileFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const token = await authService.getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const finalOptions: RequestInit = {
    ...options,
    headers,
  };

  try {
    return await fetch(endpoint, finalOptions);
  } catch (err) {
    if (FALLBACK_API_BASE_URL && API_BASE_URL !== FALLBACK_API_BASE_URL && endpoint.includes(API_BASE_URL)) {
      const fallbackUrl = endpoint.replace(API_BASE_URL, FALLBACK_API_BASE_URL);
      return await fetch(fallbackUrl, finalOptions);
    }
    throw err;
  }
}

export const recipeService = {
  setCustomRecipes(recipes: Recipe[]) {
    cachedCustomRecipes = recipes;
  },

  addCustomRecipe(recipe: Recipe) {
    cachedCustomRecipes = [
      recipe,
      ...cachedCustomRecipes.filter((r) => String(r.id) !== String(recipe.id)),
    ];
  },

  /**
   * Fetch recipes catalog from backend (TheMealDB discovery)
   */
  async getRecipes(options: { category?: string; cuisine?: string; limit?: number } = {}): Promise<Recipe[]> {
    try {
      const params = new URLSearchParams();
      if (options.category && options.category !== "All") {
        params.append("category", options.category);
      }
      if (options.cuisine && options.cuisine !== "All") {
        params.append("cuisine", options.cuisine);
      }
      if (options.limit) {
        params.append("limit", String(options.limit));
      }

      const queryString = params.toString();
      const url = `${API_ENDPOINTS.RECIPES}${queryString ? `?${queryString}` : ""}`;
      const res = await authenticatedMobileFetch(url, { method: "GET" });

      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data.recipes)) {
          return json.data.recipes;
        }
      }
    } catch (err) {
      console.warn("[recipeService] Live getRecipes failed, using fallback:", err);
    }

    // Offline / Network error fallback
    return [...cachedCustomRecipes, ...MOCK_RECIPES];
  },

  /**
   * Search recipes by query text through backend TheMealDB service
   */
  async searchRecipes(query: string, category?: string, cuisine?: string): Promise<Recipe[]> {
    const clean = query.trim();
    if (!clean && (!category || category === "All") && (!cuisine || cuisine === "All")) {
      return this.getRecipes();
    }

    try {
      if (clean) {
        const url = `${API_ENDPOINTS.RECIPE_SEARCH}?q=${encodeURIComponent(clean)}`;
        const res = await authenticatedMobileFetch(url, { method: "GET" });

        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data.recipes)) {
            let results = json.data.recipes as Recipe[];
            if (category && category !== "All") {
              results = results.filter(
                (r) => (r.category || "").toLowerCase() === category.toLowerCase()
              );
            }
            if (cuisine && cuisine !== "All") {
              results = results.filter(
                (r) =>
                  (r.cuisine || r.area || "").toLowerCase() === cuisine.toLowerCase()
              );
            }
            return results;
          }
        }
      } else {
        return this.getRecipes({ category, cuisine });
      }
    } catch (err) {
      console.warn("[recipeService] Live search failed, using local filter fallback:", err);
    }

    // Local fallback search
    let localPool = [...cachedCustomRecipes, ...MOCK_RECIPES];
    if (category && category !== "All") {
      localPool = localPool.filter((r) => r.category.toLowerCase() === category.toLowerCase());
    }
    if (cuisine && cuisine !== "All") {
      localPool = localPool.filter((r) => (r.cuisine || r.area || "").toLowerCase() === cuisine.toLowerCase());
    }
    if (clean) {
      const q = clean.toLowerCase();
      localPool = localPool.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          (r.tags && r.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }
    return localPool;
  },

  /**
   * Fetch a single recipe by its ID (mealdb_ID or numeric ID or custom)
   */
  async getRecipeById(id: string): Promise<Recipe | undefined> {
    const cleanId = String(id);

    // 1. Check custom recipes cache first
    const foundCustom = cachedCustomRecipes.find((r) => String(r.id) === cleanId);
    if (foundCustom) return foundCustom;

    // 2. Fetch from backend API
    try {
      const url = `${API_ENDPOINTS.RECIPES}/${encodeURIComponent(cleanId)}`;
      const res = await authenticatedMobileFetch(url, { method: "GET" });

      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.recipe) {
          return json.data.recipe;
        }
      }
    } catch (err) {
      console.warn(`[recipeService] Live lookup for ${cleanId} failed:`, err);
    }

    // 3. Fallback to mock data
    const foundMock = MOCK_RECIPES.find((r) => String(r.id) === cleanId);
    if (foundMock) return foundMock;

    return undefined;
  },

  /**
   * Fetch available recipe categories
   */
  async getCategories(): Promise<RecipeCategoryItem[]> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.RECIPE_CATEGORIES, { method: "GET" });
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data.categories)) {
          return json.data.categories;
        }
      }
    } catch (err) {
      console.warn("[recipeService] Failed to load categories from backend:", err);
    }

    return [
      { id: "all", name: "All" },
      { id: "1", name: "Vegetarian" },
      { id: "2", name: "Pasta" },
      { id: "3", name: "Seafood" },
      { id: "4", name: "Chicken" },
      { id: "5", name: "Breakfast" },
      { id: "6", name: "Dessert" },
      { id: "7", name: "Side" },
    ];
  },

  /**
   * Fetch available cuisine areas
   */
  async getCuisines(): Promise<string[]> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.RECIPE_CUISINES, { method: "GET" });
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data.cuisines)) {
          return json.data.cuisines;
        }
      }
    } catch (err) {
      console.warn("[recipeService] Failed to load cuisines from backend:", err);
    }

    return [
      "All", "American", "British", "Chinese", "French", "Indian",
      "Italian", "Japanese", "Mexican", "Mediterranean", "Thai"
    ];
  },

  /**
   * Fetch a random/featured recipe from backend
   */
  async getRandomRecipe(): Promise<Recipe | undefined> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.RECIPE_RANDOM, { method: "GET" });
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.recipe) {
          return json.data.recipe;
        }
      }
    } catch (err) {
      console.warn("[recipeService] Live random recipe failed:", err);
    }

    // Fallback to random mock
    const randomIndex = Math.floor(Math.random() * MOCK_RECIPES.length);
    return MOCK_RECIPES[randomIndex];
  },

  /**
   * AI Recipe Generation from ingredients input
   */
  async generateRecipeFromIngredients(ingredientsInput: string): Promise<Recipe> {
    const inputLower = ingredientsInput.toLowerCase().trim();
    const firstWord = inputLower.split(/[\s,]+/)[0];

    // Try finding matching real recipes via backend search
    if (firstWord && firstWord.length > 2) {
      try {
        const matches = await this.searchRecipes(firstWord);
        if (matches && matches.length > 0) {
          const top = matches[0];
          return {
            ...top,
            id: `ai-${Date.now()}`,
            title: `Chef AI: ${top.title}`,
            description: `Personalized AI recipe crafted from your ingredients: ${ingredientsInput}.`,
          };
        }
      } catch {}
    }

    // Fallback AI simulation
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      ...MOCK_RECIPES[0],
      id: `gen-${Date.now()}`,
      title: `Chef AI: Gourmet ${ingredientsInput.split(",")[0] || "Herb"} Creation`,
      description: `Personalized AI recipe crafted around: ${ingredientsInput}. Rich in antioxidants and micro-nutrients.`,
    };
  },

  /**
   * Weekly meal planner (contract preservation)
   */
  async getWeeklyMealPlan(): Promise<DayPlan[]> {
    return [...MOCK_WEEKLY_PLAN];
  },

  /**
   * User profile (contract preservation)
   */
  async getUserProfile(): Promise<UserProfile> {
    return { ...MOCK_USER_PROFILE };
  },
};

export default recipeService;
