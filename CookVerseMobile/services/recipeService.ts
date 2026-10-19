import { Recipe, DayPlan, UserProfile } from "../types";
import { API_ENDPOINTS, API_BASE_URL, FALLBACK_API_BASE_URL } from "../constants/api";
import { authService } from "./authService";
import { syncService } from "./syncService";
import { apiFetch } from "./apiClient";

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

  return apiFetch(endpoint, finalOptions, { retryColdStart: true });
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
  async getRecipes(options: { category?: string; cuisine?: string; diet?: string; limit?: number } = {}): Promise<Recipe[]> {
    try {
      const params = new URLSearchParams();
      if (options.category && options.category !== "All") {
        params.append("category", options.category);
      }
      if (options.cuisine && options.cuisine !== "All") {
        params.append("cuisine", options.cuisine);
      }
      if (options.diet && options.diet !== "All") {
        params.append("diet", options.diet);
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
        return [];
      }
      throw new Error(`Failed to fetch recipes: status ${res.status}`);
    } catch (err) {
      console.warn("[recipeService] Live getRecipes failed:", err);
      throw err;
    }
  },

  /**
   * Search recipes by query text through backend TheMealDB service
   */
  async searchRecipes(query: string, category?: string, cuisine?: string, diet?: string): Promise<Recipe[]> {
    const clean = query.trim();
    if (!clean && (!category || category === "All") && (!cuisine || cuisine === "All") && (!diet || diet === "All")) {
      return this.getRecipes();
    }

    try {
      if (clean) {
        const params = new URLSearchParams();
        params.append("q", clean);
        if (diet && diet !== "All") {
          params.append("diet", diet);
        }

        const url = `${API_ENDPOINTS.RECIPE_SEARCH}?${params.toString()}`;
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
          return [];
        }
        throw new Error(`Search request failed with status ${res.status}`);
      } else {
        return this.getRecipes({ category, cuisine, diet });
      }
    } catch (err) {
      console.warn("[recipeService] Live search failed:", err);
      throw err;
    }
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

    return undefined;
  },

  /**
   * Generate a personalized recipe using backend Gemini AI service (preview only)
   */
  async generateAiRecipe(options: {
    ingredients?: string[];
    ingredientMode?: "strict" | "allow_additional";
    dietaryPreference?: string;
    mealType?: string;
    cookingTime?: number;
    servings?: number;
    customInstructions?: string;
    prompt?: string;
  }): Promise<{
    canProduceRecipe: boolean;
    recipe: Recipe | null;
    insufficientReason?: string | null;
    suggestedIngredients?: string[];
    ingredientMode?: string;
  }> {
    const endpoint = API_ENDPOINTS.AI_GENERATE_RECIPE || API_ENDPOINTS.RECIPE_GENERATE;
    const res = await authenticatedMobileFetch(endpoint, {
      method: "POST",
      body: JSON.stringify(options),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data?.canProduceRecipe === false) {
        return {
          canProduceRecipe: false,
          recipe: null,
          insufficientReason: json.data.insufficientReason || "More ingredients required",
          suggestedIngredients: json.data.suggestedIngredients || [],
          ingredientMode: json.data.ingredientMode || options.ingredientMode || "strict",
        };
      }
      const recipe = json.data?.recipe || (json.data?.recipes && json.data.recipes[0]);
      if (recipe) {
        return {
          canProduceRecipe: true,
          recipe: { ...recipe, isSaved: false },
          ingredientMode: json.data?.ingredientMode || options.ingredientMode || "strict",
        };
      }
    }
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.message || `Recipe generation failed with status ${res.status}`);
  },

  /**
   * Save an AI-generated recipe into MongoDB collection
   */
  async saveGeneratedRecipe(recipe: Recipe): Promise<Recipe> {
    const endpoint = API_ENDPOINTS.AI_SAVE_RECIPE;
    const res = await authenticatedMobileFetch(endpoint, {
      method: "POST",
      body: JSON.stringify({ recipe }),
    });

    if (res.ok) {
      const json = await res.json();
      const saved = json.data?.recipe || { ...recipe, isSaved: true };
      return saved;
    }
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.message || `Failed to save recipe: status ${res.status}`);
  },

  /**
   * AI Recipe Generation from ingredients input using backend AI service
   */
  async generateRecipeFromIngredients(ingredientsInput: string, mealType = "Any"): Promise<Recipe> {
    const rawList = ingredientsInput
      .split(/[,;\n]+/)
      .map((i) => i.trim())
      .filter(Boolean);

    const ingredients = rawList.length > 0 ? rawList : [ingredientsInput.trim()];

    try {
      const res = await this.generateAiRecipe({ ingredients, mealType });
      if (res.recipe) return res.recipe;
    } catch (err) {
      console.warn("[recipeService] Live AI recipe generation failed, trying search fallback:", err);
    }

    // Try finding matching real recipes via backend search
    const firstWord = ingredients[0] || "";
    if (firstWord && firstWord.length > 2) {
      try {
        const matches = await this.searchRecipes(firstWord);
        if (matches && matches.length > 0) {
          const top = matches[0];
          return {
            ...top,
            id: `ai-${Date.now()}`,
            title: `Chef AI: ${top.title}`,
            description: `Personalized recipe curated from: ${ingredientsInput}.`,
          };
        }
      } catch {}
    }

    throw new Error("Unable to craft recipes with these ingredients. Please try adjusting your ingredients.");
  },

  /**
   * Fetch all AI generated recipes for the authenticated user
   */
  async fetchGeneratedRecipes(): Promise<Recipe[]> {
    try {
      const res = await authenticatedMobileFetch(API_ENDPOINTS.RECIPES_GENERATED, { method: "GET" });
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data.recipes)) {
          return json.data.recipes;
        }
      }
    } catch (err) {
      console.warn("[recipeService] fetchGeneratedRecipes failed:", err);
    }
    return [];
  },

  /**
   * Delete an AI generated recipe
   */
  async deleteGeneratedRecipe(id: string): Promise<boolean> {
    try {
      const res = await authenticatedMobileFetch(`${API_ENDPOINTS.RECIPES_GENERATED}/${id}`, {
        method: "DELETE",
      });
      return res.ok;
    } catch (err) {
      console.warn("[recipeService] deleteGeneratedRecipe failed:", err);
      return false;
    }
  },

  /**
   * Weekly meal planner (contract preservation)
   */
  async getWeeklyMealPlan(): Promise<DayPlan[]> {
    try {
      const syncRes = await syncService.fetchSyncData();
      if (syncRes.success && syncRes.data?.mealPlan) {
        const plan = syncRes.data.mealPlan;
        const daysMap: Record<string, { full: string; date: string }> = {
          Mon: { full: "Monday", date: "Mon" },
          Tue: { full: "Tuesday", date: "Tue" },
          Wed: { full: "Wednesday", date: "Wed" },
          Thu: { full: "Thursday", date: "Thu" },
          Fri: { full: "Friday", date: "Fri" },
          Sat: { full: "Saturday", date: "Sat" },
          Sun: { full: "Sunday", date: "Sun" },
        };
        return Object.keys(daysMap).map((day) => {
          const item = (plan as Record<string, any>)[day] || {};
          return {
            dayName: day,
            dayFull: daysMap[day].full,
            dateFormatted: daysMap[day].date,
            meals: {
              breakfast: item.breakfast || { id: "", recipeId: "", recipeTitle: "", calories: 0, cookTimeMinutes: 0, imageUrl: "" },
              lunch: item.lunch || { id: "", recipeId: "", recipeTitle: "", calories: 0, cookTimeMinutes: 0, imageUrl: "" },
              dinner: item.dinner || { id: "", recipeId: "", recipeTitle: "", calories: 0, cookTimeMinutes: 0, imageUrl: "" },
            },
            totalCalories: (item.breakfast?.calories || 0) + (item.lunch?.calories || 0) + (item.dinner?.calories || 0),
          };
        });
      }
    } catch (err) {
      console.warn("[recipeService] getWeeklyMealPlan failed:", err);
    }
    return [];
  },

  /**
   * User profile (contract preservation)
   */
  async getUserProfile(): Promise<UserProfile | null> {
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        return {
          name: user.name || "CookVerse Chef",
          email: user.email || "",
          avatarUrl: user.avatarUrl || "",
          tier: "Free",
          recipesGenerated: 0,
          dietaryPreferences: user.preferences?.dietaryPreference ? [user.preferences.dietaryPreference] : [],
          dietaryExclusions: user.preferences?.dietaryExclusions || [],
          allergies: user.preferences?.allergies || [],
        };
      }
    } catch (err) {
      console.warn("[recipeService] getUserProfile failed:", err);
    }
    return null;
  },
};

export default recipeService;
