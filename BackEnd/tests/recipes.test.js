import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import RecipeService from "../src/services/recipe.service.js";
import User from "../src/models/user.model.js";

describe("CookVerse Recipes API Suite (/api/recipes)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockNormalizedRecipe = {
    id: "mealdb_52772",
    mealId: "52772",
    title: "Teriyaki Chicken Casserole",
    name: "Teriyaki Chicken Casserole",
    description: "Authentic Japanese Chicken recipe crafted with soy sauce, ginger.",
    imageUrl: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
    thumbnail: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
    image: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
    category: "Chicken",
    area: "Japanese",
    cuisine: "Japanese",
    instructions: [{ stepNumber: 1, instruction: "Preheat oven to 350 F." }],
    rawInstructions: "Preheat oven to 350 F.",
    ingredients: [
      { id: "ing_52772_1", name: "soy sauce", amount: "3/4 cup" },
      { id: "ing_52772_2", name: "water", amount: "1/2 cup" },
    ],
    measurements: [{ ingredient: "soy sauce", measurement: "3/4 cup" }],
    tags: ["Meat", "Casserole"],
    time: "30 mins",
    cookTimeMinutes: 30,
    prepTimeMinutes: 10,
    calories: 420,
    servings: 2,
    difficulty: "Medium",
    dietary: {
      isVegetarian: false,
      isVegan: false,
      isDairyFree: true,
      isEggFree: true,
      isGlutenFree: false,
      isNutFree: true,
      label: "Non-Vegetarian",
    },
    dietaryLabel: "Non-Vegetarian",
    sourceUrl: "https://example.com/recipe",
    youtubeUrl: "https://www.youtube.com/watch?v=123",
    isExternal: true,
    provider: "TheMealDB",
  };

  it("1. should retrieve recipe categories", async () => {
    vi.spyOn(RecipeService, "getCategories").mockResolvedValue([
      { id: "1", name: "Vegetarian", thumbnail: "" },
      { id: "2", name: "Pasta", thumbnail: "" },
    ]);

    const res = await request(app).get("/api/recipes/categories");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.categories.length).toBeGreaterThan(0);
  });

  it("2. should retrieve cuisine areas", async () => {
    vi.spyOn(RecipeService, "getCuisines").mockResolvedValue(["Italian", "Japanese", "Indian"]);

    const res = await request(app).get("/api/recipes/cuisines");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.cuisines).toContain("Japanese");
  });

  it("3. should search recipes by keyword", async () => {
    vi.spyOn(RecipeService, "search").mockResolvedValue([mockNormalizedRecipe]);

    const res = await request(app).get("/api/recipes/search?q=chicken");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.recipes.length).toBe(1);
    expect(res.body.data.recipes[0].title).toBe("Teriyaki Chicken Casserole");
    expect(res.body.data.recipes[0].isSaved).toBe(false);
  });

  it("4. should retrieve recipe details by meal ID", async () => {
    vi.spyOn(RecipeService, "getById").mockResolvedValue(mockNormalizedRecipe);

    const res = await request(app).get("/api/recipes/52772");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.recipe.mealId).toBe("52772");
    expect(res.body.data.recipe.ingredients.length).toBe(2);
  });

  it("5. should discover recipes with category or cuisine filters", async () => {
    vi.spyOn(RecipeService, "discover").mockResolvedValue([mockNormalizedRecipe]);

    const res = await request(app).get("/api/recipes?category=Chicken&limit=5");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.recipes.length).toBe(1);
  });

  it("6. should retrieve a random recipe", async () => {
    vi.spyOn(RecipeService, "getRandom").mockResolvedValue(mockNormalizedRecipe);

    const res = await request(app).get("/api/recipes/random");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.recipe.title).toBe("Teriyaki Chicken Casserole");
  });
});
