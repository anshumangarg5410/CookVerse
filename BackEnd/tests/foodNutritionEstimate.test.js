import { describe, it, expect } from "vitest";
import { getFallbackNutrition } from "../src/services/geminiNutritionService.js";
import { aiEstimateNutritionSchema } from "../src/validators/ai.validator.js";

describe("AI Food Nutrition Estimation Suite", () => {
  it("should validate input schema with foodName", () => {
    const valid = aiEstimateNutritionSchema.safeParse({
      foodName: "Scrambled eggs with spinach",
      servingSize: "1 plate",
      brand: "Homemade",
    });
    expect(valid.success).toBe(true);
    expect(valid.data.foodName).toBe("Scrambled eggs with spinach");
  });

  it("should reject input schema when foodName is missing or empty", () => {
    const invalid = aiEstimateNutritionSchema.safeParse({
      foodName: "   ",
    });
    expect(invalid.success).toBe(false);
  });

  it("should provide realistic fallback nutrition for common foods", () => {
    const eggEstimate = getFallbackNutrition("Scrambled Eggs");
    expect(eggEstimate.calories).toBeGreaterThan(100);
    expect(eggEstimate.protein).toBeGreaterThan(5);
    expect(eggEstimate.healthVerdict).toBe("healthy");

    const pizzaEstimate = getFallbackNutrition("Pepperoni Pizza");
    expect(pizzaEstimate.calories).toBeGreaterThan(200);
    expect(pizzaEstimate.healthVerdict).toBe("caution");
  });
});
