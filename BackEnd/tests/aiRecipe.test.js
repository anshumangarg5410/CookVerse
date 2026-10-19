import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import AuthService from "../src/services/auth.service.js";
import AiRecipeService, { normalizeAiRecipe } from "../src/services/aiRecipe.service.js";

function generateAuthToken(userId = "65f1a2b3c4d5e6f7a8b9c0d1") {
  return AuthService.generateToken({
    id: userId,
    email: "chef@example.com",
    role: "user",
  });
}

describe("CookVerse AI Recipe Generation & Persistence Suite (/api/ai)", () => {
  const mockUserId = "65f1a2b3c4d5e6f7a8b9c0d1";
  const validToken = generateAuthToken(mockUserId);

  const mockUserRecord = {
    _id: mockUserId,
    id: mockUserId,
    email: "chef@example.com",
    name: "Chef User",
    preferences: {
      dietaryPreference: "Vegetarian",
    },
    savedRecipes: [],
    save: vi.fn().mockResolvedValue(true),
    markModified: vi.fn(),
  };

  const sampleMockRecipe = {
    id: "ai_test_123",
    title: "Paneer Herb Stir Fry",
    name: "Paneer Herb Stir Fry",
    description: "Savory high protein paneer sautéed with aromatic herbs.",
    ingredients: [
      { id: "ing_ai_1", name: "paneer", quantity: 200, unit: "g", amount: "200 g" },
      { id: "ing_ai_2", name: "onion", quantity: 1, unit: "medium", amount: "1 medium" },
    ],
    instructions: ["Sauté onions in olive oil.", "Add cubed paneer and spices."],
    instructionSteps: [
      { stepNumber: 1, instruction: "Sauté onions in olive oil." },
      { stepNumber: 2, instruction: "Add cubed paneer and spices." },
    ],
    preparationTimeMinutes: 10,
    cookingTimeMinutes: 15,
    servings: 2,
    nutritionPerServing: {
      calories: 320,
      proteinGrams: 22,
      carbohydratesGrams: 10,
      fatGrams: 18,
      isEstimated: true,
    },
    dietaryTags: ["Vegetarian", "High-Protein", "Gluten-Free"],
    isAiGenerated: true,
    isSaved: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Authentication & Security Protection", () => {
    it("1. should reject unauthenticated requests to generate recipe", async () => {
      const res = await request(app)
        .post("/api/ai/generate-recipe")
        .send({ ingredients: ["paneer", "tomato"] });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("2. should reject unauthenticated requests to save recipe", async () => {
      const res = await request(app)
        .post("/api/ai/save-recipe")
        .send({ recipe: sampleMockRecipe });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("Input Validation & Error Handling", () => {
    it("3. should reject generation requests with empty ingredients and no instructions", async () => {
      const res = await request(app)
        .post("/api/ai/generate-recipe")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ ingredients: [] });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("4. should accept generation requests with custom prompt even if ingredients array is empty", async () => {
      vi.spyOn(User, "findById").mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUserRecord),
      });
      vi.spyOn(AiRecipeService, "generateRecipe").mockResolvedValue(sampleMockRecipe);

      const res = await request(app)
        .post("/api/ai/generate-recipe")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ customInstructions: "Make a high-protein vegan breakfast" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.recipe.title).toBe("Paneer Herb Stir Fry");
      expect(res.body.data.isSaved).toBe(false);
    });
  });

  describe("Recipe Generation & Preview Behavior (Unpersisted)", () => {
    it("5. should generate recipe preview without persisting to MongoDB", async () => {
      vi.spyOn(User, "findById").mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUserRecord),
      });
      const saveSpy = vi.spyOn(mockUserRecord, "save");
      vi.spyOn(AiRecipeService, "generateRecipe").mockResolvedValue(sampleMockRecipe);

      const res = await request(app)
        .post("/api/ai/generate-recipe")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          ingredients: ["paneer", "onion", "tomato"],
          dietaryPreference: "Vegetarian",
          mealType: "Dinner",
          cookingTime: 25,
          servings: 2,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.recipe).toBeDefined();
      expect(res.body.data.isSaved).toBe(false);
      // Ensure user save was NOT invoked during generation preview!
      expect(saveSpy).not.toHaveBeenCalled();
    });
  });

  describe("Explicit Recipe Saving (Persist to MongoDB)", () => {
    it("6. should save recipe only when user explicitly invokes /api/ai/save-recipe", async () => {
      const userInstance = {
        ...mockUserRecord,
        savedRecipes: [],
        save: vi.fn().mockResolvedValue(true),
        markModified: vi.fn(),
      };
      vi.spyOn(User, "findById").mockResolvedValue(userInstance);

      const res = await request(app)
        .post("/api/ai/save-recipe")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ recipe: sampleMockRecipe });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isSaved).toBe(true);
      expect(userInstance.savedRecipes.length).toBe(1);
      expect(userInstance.savedRecipes[0].isAiGenerated).toBe(true);
      expect(userInstance.save).toHaveBeenCalled();
    });

    it("7. should prevent duplicate saves if recipe is saved more than once", async () => {
      const userInstance = {
        ...mockUserRecord,
        savedRecipes: [
          {
            ...sampleMockRecipe,
            savedAt: new Date(),
          },
        ],
        save: vi.fn().mockResolvedValue(true),
        markModified: vi.fn(),
      };
      vi.spyOn(User, "findById").mockResolvedValue(userInstance);

      const res = await request(app)
        .post("/api/ai/save-recipe")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ recipe: sampleMockRecipe });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      // Remains exactly 1 item, no duplicate inserted
      expect(userInstance.savedRecipes.length).toBe(1);
    });
  });

  describe("Dietary & Nutrition Validation Rules", () => {
    it("8. should strictly verify dietary status and disallow false Vegetarian labels", () => {
      const rawAiOutput = {
        title: "Chicken Salad",
        ingredients: [
          { name: "chicken breast", quantity: 200, unit: "g" },
          { name: "lettuce", quantity: 50, unit: "g" },
        ],
        instructions: ["Chop and toss together."],
        dietaryTags: ["Vegetarian"], // False claim by AI
      };

      const normalized = normalizeAiRecipe(rawAiOutput);
      expect(normalized.dietaryTags).not.toContain("Vegetarian");
      expect(normalized.dietaryTags).toContain("Non-Vegetarian");
      expect(normalized.dietary.isVegetarian).toBe(false);
      expect(normalized.nutritionPerServing.isEstimated).toBe(true);
    });

    it("9. should verify true Vegetarian recipes and mark nutrition as estimated", () => {
      const rawAiOutput = {
        title: "Paneer Tikka",
        ingredients: [
          { name: "paneer", quantity: 200, unit: "g" },
          { name: "bell pepper", quantity: 1, unit: "piece" },
        ],
        instructions: ["Marinate paneer and grill for 10 minutes."],
      };

      const normalized = normalizeAiRecipe(rawAiOutput);
      expect(normalized.dietaryTags).toContain("Vegetarian");
      expect(normalized.dietary.isVegetarian).toBe(true);
      expect(normalized.nutritionPerServing.isEstimated).toBe(true);
    });
  });
});
