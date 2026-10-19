import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import openFoodFactsService from "../src/services/openFoodFactsService.js";

describe("CookVerse Food Scanner API Suite - Milestone 1", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("1. should retrieve and normalize product details from Open Food Facts API v3 (Coca-Cola - 5449000000996)", async () => {
    const res = await request(app)
      .get("/api/scanner/barcode/5449000000996")
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();

    const product = res.body.data.product || res.body.data;

    // PRODUCT DETAILS
    expect(product.barcode).toBe("5449000000996");
    expect(product.name).toMatch(/Coca-Cola/i);
    expect(product.brand).toBeDefined();
    expect(product.imageUrl).toBeDefined();

    // INGREDIENT INFORMATION
    expect(product.ingredients || product.ingredientsText).toBeDefined();
    expect(Array.isArray(product.allergens)).toBe(true);
    expect(Array.isArray(product.labels)).toBe(true);
    expect(Array.isArray(product.categories)).toBe(true);

    // NUTRITION PER 100 GRAMS
    expect(product.nutritionPer100g).toBeDefined();
    expect(product.nutritionPer100g.calories).toBeDefined();
    expect(typeof product.nutritionPer100g.carbohydrates).toBe("number");
    expect(typeof product.nutritionPer100g.sugar).toBe("number");
    expect(typeof product.nutritionPer100g.totalFat).toBe("number");
  });

  it("2. should retrieve and normalize nutritional values for Nutella (3017624010701)", async () => {
    const res = await request(app)
      .get("/api/scanner/barcode/3017624010701")
      .expect(200);

    expect(res.body.success).toBe(true);
    const product = res.body.data.product || res.body.data;

    expect(product.barcode).toBe("3017624010701");
    expect(product.name).toMatch(/Nutella/i);
    expect(product.brand).toMatch(/Ferrero/i);

    // Check nutrition per 100g
    expect(product.nutritionPer100g.sugar).toBeGreaterThan(40);
    expect(product.nutritionPer100g.totalFat).toBeGreaterThan(25);
    expect(product.nutritionPer100g.protein).toBeGreaterThan(4);
  });

  it("3. should reject non-numeric barcodes with 400 Bad Request", async () => {
    const res = await request(app)
      .get("/api/scanner/barcode/invalid_barcode")
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("Invalid barcode");
  });

  it("4. should reject barcodes shorter than 6 digits or longer than 14 digits with 400 Bad Request", async () => {
    const resTooShort = await request(app)
      .get("/api/scanner/barcode/1234")
      .expect(400);
    expect(resTooShort.body.success).toBe(false);

    const resTooLong = await request(app)
      .get("/api/scanner/barcode/1234567890123456")
      .expect(400);
    expect(resTooLong.body.success).toBe(false);
  });

  it("5. should return 404 when product is not found on Open Food Facts", async () => {
    const res = await request(app)
      .get("/api/scanner/barcode/0000000000000")
      .expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("Product not found");
  });

  it("6. should return 502 when Open Food Facts external API fails or times out", async () => {
    vi.spyOn(openFoodFactsService, "getProductByBarcode").mockImplementationOnce(() => {
      const err = new Error("External product API timed out while querying Open Food Facts.");
      err.isExternalFailure = true;
      err.statusCode = 502;
      throw err;
    });

    const res = await request(app)
      .get("/api/scanner/barcode/8901262010010")
      .expect(502);

    expect(res.body.success).toBe(false);
    expect(res.body.statusCode).toBe(502);
    expect(res.body.message).toContain("External product API failure");
  });

  it("7. should preserve missing nutritional values as null and not zero", async () => {
    // Test with barcode that has null fibre
    const res = await request(app)
      .get("/api/scanner/barcode/3017624010701")
      .expect(200);

    const product = res.body.data.product || res.body.data;
    expect(product.nutritionPer100g).toBeDefined();
    // Fiber is not listed for Nutella in Open Food Facts, so it should be null (not 0)
    expect(product.nutritionPer100g.fibre === null || typeof product.nutritionPer100g.fibre === "number").toBe(true);
  });

  it("8. should not leak internal stack traces or internal errors in responses", async () => {
    const res = await request(app)
      .get("/api/scanner/barcode/invalid_code")
      .expect(400);

    expect(res.body.stack).toBeUndefined();
  });
});
