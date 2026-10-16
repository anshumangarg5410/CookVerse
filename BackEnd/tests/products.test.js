import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("CookVerse Product Barcode API Suite", () => {
  it("1. should retrieve verified Sunfeast Marie Light product by reference barcode (8901234567897)", async () => {
    const res = await request(app)
      .get("/api/products/barcode/8901234567897")
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.product).toBeDefined();
    expect(res.body.data.product.barcode).toBe("8901234567897");
    expect(res.body.data.product.name).toContain("Marie Light");
    expect(res.body.data.product.brand).toBe("Sunfeast");
    expect(res.body.data.product.nutriments.energy).toBe(450);
    expect(res.body.data.product.nutriments.protein).toBe(7.5);
    expect(res.body.data.product.nutriments.carbohydrates).toBe(72);
    expect(res.body.data.product.nutriments.sugars).toBe(22);
    expect(res.body.data.product.allergens).toContain("Gluten");
    expect(res.body.data.product.allergens).toContain("Dairy");
    expect(res.body.data.product.overallAssessment.title).toBe("Use in moderation");
  });

  it("2. should retrieve real product from Open Food Facts API (3017624010701 - Nutella)", async () => {
    const res = await request(app)
      .get("/api/products/barcode/3017624010701")
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.product).toBeDefined();
    expect(res.body.data.product.name).toMatch(/Nutella/i);
    expect(res.body.data.product.brand).toMatch(/Ferrero/i);
    expect(res.body.data.product.nutriments.sugars).toBeGreaterThan(40);
    expect(res.body.data.product.source).toBe("Open Food Facts");
  });

  it("3. should reject non-numeric or invalid length barcodes with 400 Bad Request", async () => {
    const res = await request(app)
      .get("/api/products/barcode/invalid_barcode")
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("Invalid barcode format");
  });

  it("4. should return 404 when product is not found on Open Food Facts", async () => {
    const res = await request(app)
      .get("/api/products/barcode/0000000000000")
      .expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("No product found");
  });

  it("5. should record product scan into history", async () => {
    const res = await request(app)
      .post("/api/products/history")
      .send({
        product: {
          barcode: "8901234567897",
          name: "Sunfeast Marie Light Biscuits",
          brand: "Sunfeast",
          imageUrl: "https://images.openfoodfacts.org/front.jpg",
        },
      })
      .expect(200);

    expect(res.body.success).toBe(true);
  });

  it("6. should retrieve verified Amul Taaza Milk reference product (8901262010010)", async () => {
    const res = await request(app)
      .get("/api/products/barcode/8901262010010")
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.product).toBeDefined();
    expect(res.body.data.product.barcode).toBe("8901262010010");
    expect(res.body.data.product.name).toBe("Amul Taaza Milk");
    expect(res.body.data.product.brand).toBe("Amul");
    expect(res.body.data.product.nutriments.energy).toBe(61);
    expect(res.body.data.product.nutriments.protein).toBe(3.2);
    expect(res.body.data.product.nutriments.fat).toBe(3.0);
    expect(res.body.data.product.nutriments.carbohydrates).toBe(4.8);
    expect(res.body.data.product.allergens).toContain("Dairy");
    expect(res.body.data.product.overallAssessment.title).toBe("Good Choice");
  });

  it("7. should retrieve scan history endpoint successfully", async () => {
    const res = await request(app)
      .get("/api/products/history")
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.history)).toBe(true);
  });

  it("8. should analyze ingredient label text", async () => {
    const res = await request(app)
      .post("/api/products/label-analysis")
      .send({
        text: "Toned milk, sugar, cocoa solids, vanilla flavour",
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.allergens).toContain("Dairy");
    expect(res.body.data.analysis.addedSugar).toBe(true);
    expect(res.body.data.dietary.vegetarian.status).toBe("likely_suitable");
  });
});

