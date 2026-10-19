import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import AuthService from "../src/services/auth.service.js";
import AiRecipeService, {
  normalizeAiRecipe,
  normalizeIngredientName,
  isIngredientPermitted,
  findUnpermittedIngredients,
  findUnpermittedInstructionIngredients,
  evaluateIngredientSufficiency,
} from "../src/services/aiRecipe.service.js";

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
    vi.restoreAllMocks();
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

  describe("Ingredient-Restricted Generation & Validation (Cases A-F)", () => {
    it("Case A: Only whey protein powder selected in strict mode -> does NOT generate recipe requiring unselected ricotta, flour, eggs, butter", async () => {
      vi.spyOn(User, "findById").mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUserRecord),
      });

      const res = await request(app)
        .post("/api/ai/generate-recipe")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          ingredients: ["Whey Protein Powder"],
          ingredientMode: "strict",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.canProduceRecipe).toBe(false);
      expect(res.body.data.insufficientReason).toContain(
        "Whey protein powder alone has limited standalone culinary uses"
      );
      expect(res.body.data.suggestedIngredients).toBeDefined();
      expect(res.body.data.recipe).toBeNull();
    });

    it("Case B: Whey protein powder, oats, and banana selected in strict mode -> recipe uses only selected ingredients", () => {
      const rawAiOutput = {
        title: "3-Ingredient Protein Banana Oat Bites",
        description:
          "Quick energy bites made using only ripe banana, rolled oats, and whey protein.",
        ingredients: [
          { name: "Whey Protein Powder", quantity: 1, unit: "scoop" },
          { name: "Rolled Oats", quantity: 0.5, unit: "cup" },
          { name: "Ripe Banana", quantity: 1, unit: "medium" },
        ],
        instructions: [
          "Mash banana in a bowl.",
          "Mix in oats and whey protein.",
          "Roll into bites and chill.",
        ],
      };

      const normalized = normalizeAiRecipe(rawAiOutput, {
        ingredients: ["Whey Protein Powder", "Oats", "Banana"],
        ingredientMode: "strict",
      });

      expect(normalized.canProduceRecipe).toBe(true);
      expect(normalized.ingredientMode).toBe("strict");
      expect(normalized.hasAdditionalIngredients).toBe(false);
      expect(normalized.additionalIngredients).toHaveLength(0);
      expect(normalized.userIngredients).toHaveLength(3);
    });

    it("Case C: Whey protein powder selected, additional ingredients allowed -> clearly separates user ingredients from additional ingredients", () => {
      const rawAiOutput = {
        title: "Creamy Protein Oats Bowl",
        description:
          "Hearty oatmeal enhanced with whey protein powder, almond milk, and chia seeds.",
        ingredients: [
          { name: "Whey Protein Powder", quantity: 1, unit: "scoop", source: "user" },
          { name: "Rolled Oats", quantity: 0.5, unit: "cup", source: "additional" },
          { name: "Almond Milk", quantity: 1, unit: "cup", source: "additional" },
          { name: "Chia Seeds", quantity: 1, unit: "tsp", source: "optional" },
        ],
        instructions: [
          "Cook oats in almond milk.",
          "Stir in whey protein powder.",
          "Top with chia seeds.",
        ],
      };

      const normalized = normalizeAiRecipe(rawAiOutput, {
        ingredients: ["Whey Protein Powder"],
        ingredientMode: "allow_additional",
      });

      expect(normalized.canProduceRecipe).toBe(true);
      expect(normalized.ingredientMode).toBe("allow_additional");
      expect(normalized.hasAdditionalIngredients).toBe(true);
      expect(normalized.userIngredients).toHaveLength(1);
      expect(normalized.userIngredients[0].name).toBe("Whey Protein Powder");
      expect(normalized.additionalIngredients).toHaveLength(2);
      expect(normalized.optionalIngredients).toHaveLength(1);
    });

    it("Case D: An AI response contains an unselected ingredient in strict mode -> rejected by backend validator", () => {
      const permitted = ["Whey Protein Powder"];
      const hallucinatedIngredients = [
        { name: "Whey Protein Powder" },
        { name: "Whole milk ricotta cheese" },
        { name: "All-purpose flour" },
        { name: "Eggs" },
        { name: "Unsalted butter" },
      ];

      const unpermitted = findUnpermittedIngredients(hallucinatedIngredients, permitted);
      expect(unpermitted).toContain("Whole milk ricotta cheese");
      expect(unpermitted).toContain("All-purpose flour");
      expect(unpermitted).toContain("Eggs");
      expect(unpermitted).toContain("Unsalted butter");
      expect(unpermitted).not.toContain("Whey Protein Powder");
    });

    it("Case E: A recipe instruction refers to an ingredient that is not permitted -> rejected by backend validator", () => {
      const permitted = ["Whey Protein Powder", "Oats"];
      const badInstructions = [
        "In a saucepan, melt 2 tablespoons of butter over medium heat.",
        "Add flour and whisk until smooth.",
        "Stir in whey protein and oats.",
      ];

      const violations = findUnpermittedInstructionIngredients(badInstructions, permitted);
      expect(violations).toContain("butter");
      expect(violations).toContain("flour");
    });

    it("Case F: The available ingredients cannot produce a reasonable recipe -> explains limitation rather than fabricating a recipe", () => {
      const sufficiency = evaluateIngredientSufficiency(["Baking Powder"]);
      expect(sufficiency.isSufficient).toBe(false);
      expect(sufficiency.reason).toContain("may not be sufficient for a practical standalone recipe");
      expect(sufficiency.suggestedIngredients.length).toBeGreaterThan(0);
    });
  });
});

