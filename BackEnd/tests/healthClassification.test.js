import { describe, it, expect } from "vitest";
import { evaluateOverallHealthVerdict } from "../src/services/nutritionIntelligenceService.js";

describe("Health Classification Algorithm Suite", () => {
  const defaultThresholds = {
    sugar: { value: 12.5 },
    saturatedFat: { value: 3.0 },
    sodium: { value: 300 },
    calories: { value: 250 },
    protein: { value: 10.0 },
    fiber: { value: 3.0 },
  };

  it("should classify an item as UNHEALTHY if it contains an AI-expanded excluded ingredient (e.g. maltodextrin for sugar)", () => {
    const product = {
      name: "Crispy Snack Chips",
      ingredientsText: "Potatoes, vegetable oil, seasoning (salt, maltodextrin, spices)",
      nutritionPer100g: {
        calories: 180,
        sugar: 1.0,
        saturatedFat: 1.5,
        sodium: 150,
      },
    };

    const nutritionProfile = {
      excludedIngredients: [
        {
          name: "sugar",
          expandedAliases: ["maltodextrin", "dextrose", "high fructose corn syrup", "corn syrup"],
        },
      ],
      configuredThresholds: defaultThresholds,
    };

    const verdict = evaluateOverallHealthVerdict({
      amounts: { perServing: { sugar: 1.0, saturatedFat: 1.5, sodium: 150, calories: 180 } },
      activeThresholds: defaultThresholds,
      product,
      nutritionProfile,
    });

    expect(verdict.status).toBe("unhealthy");
    expect(verdict.isExclusionViolation).toBe(true);
    expect(verdict.matchedExclusions.length).toBeGreaterThan(0);
    expect(verdict.matchedExclusions[0].matchedIngredient).toBe("maltodextrin");
    expect(verdict.matchedExclusions[0].ruleName).toBe("sugar");
  });

  it("should classify an item as UNHEALTHY if multiple nutrient thresholds are breached (e.g. high sugar + high saturated fat)", () => {
    const product = {
      name: "Frosted Chocolate Donut",
      ingredientsText: "Enriched wheat flour, vegetable shortening, water",
      nutritionPer100g: {
        calories: 420,
        sugar: 28.0,
        saturatedFat: 9.0,
        sodium: 400,
      },
    };

    const verdict = evaluateOverallHealthVerdict({
      amounts: { perServing: { sugar: 28.0, saturatedFat: 9.0, sodium: 400, calories: 420 } },
      activeThresholds: defaultThresholds,
      product,
      nutritionProfile: { excludedIngredients: [], configuredThresholds: defaultThresholds },
    });

    expect(verdict.status).toBe("unhealthy");
    expect(verdict.isExclusionViolation).toBe(false);
    expect(verdict.exceededLimits.length).toBeGreaterThanOrEqual(2);
  });

  it("should classify an item as HEALTHY when nutrients comply with thresholds and no excluded ingredients are present", () => {
    const product = {
      name: "Steamed Edamame",
      ingredientsText: "Edamame soybeans, sea salt",
      nutritionPer100g: {
        calories: 120,
        sugar: 2.0,
        saturatedFat: 0.5,
        sodium: 120,
        protein: 11.0,
        fiber: 5.0,
      },
    };

    const verdict = evaluateOverallHealthVerdict({
      amounts: { perServing: { sugar: 2.0, saturatedFat: 0.5, sodium: 120, calories: 120, protein: 11.0, fiber: 5.0 } },
      activeThresholds: defaultThresholds,
      product,
      nutritionProfile: {
        excludedIngredients: [{ name: "sugar", expandedAliases: ["maltodextrin", "dextrose"] }],
        configuredThresholds: defaultThresholds,
      },
    });

    expect(verdict.status).toBe("healthy");
    expect(verdict.isExclusionViolation).toBe(false);
  });
});
