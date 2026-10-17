import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_super_secret_key_1234567890_at_least_32_characters";

import app from "../src/app.js";
import User from "../src/models/user.model.js";

vi.mock("../src/models/user.model.js");

const testUserId = "660c1f2e9d2f4b001a112233";
const validToken = jwt.sign(
  { id: testUserId, role: "user" },
  process.env.JWT_SECRET,
  { algorithm: "HS256" }
);

describe("CookVerse User Data Synchronization Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/user/sync", () => {
    it("should reject sync request without auth token", async () => {
      const res = await request(app).get("/api/user/sync");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return synchronized user data with valid auth token", async () => {
      User.findById = vi.fn().mockResolvedValue({
        _id: testUserId,
        shoppingList: [{ id: "1", name: "Basil", category: "Produce", checked: false }],
        savedRecipes: [{ id: "1", title: "Paneer Tikka" }],
        mealPlan: { Mon: { breakfast: "Toast" } },
      });

      const res = await request(app)
        .get("/api/user/sync")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.shoppingList).toHaveLength(1);
      expect(res.body.data.savedRecipes).toHaveLength(1);
      expect(res.body.data.mealPlan.Mon.breakfast).toBe("Toast");
    });
  });

  describe("Shopping List API", () => {
    it("should add a new item to shopping list", async () => {
      User.findByIdAndUpdate = vi.fn().mockResolvedValue({
        shoppingList: [
          { id: "1", name: "Basil", category: "Produce", checked: false },
          { id: "123", name: "Tomatoes", category: "Produce", checked: false },
        ],
      });

      const res = await request(app)
        .post("/api/user/shopping-list")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ name: "Tomatoes", category: "Produce" });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.item.name).toBe("Tomatoes");
    });

    it("should delete item from shopping list", async () => {
      User.findByIdAndUpdate = vi.fn().mockResolvedValue({
        shoppingList: [],
      });

      const res = await request(app)
        .delete("/api/user/shopping-list/1")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe("Saved Recipes API", () => {
    it("should toggle save recipe successfully", async () => {
      const mockUser = {
        _id: testUserId,
        savedRecipes: [],
        markModified: vi.fn(),
        save: vi.fn().mockResolvedValue(true),
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .post("/api/user/saved-recipes")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ recipe: { id: "10", title: "Grilled Salmon" } });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isSaved).toBe(true);
      expect(mockUser.savedRecipes).toHaveLength(1);
    });
  });

  describe("Custom Recipes API", () => {
    it("should create a custom recipe and save it", async () => {
      const mockUser = {
        _id: testUserId,
        customRecipes: [],
        savedRecipes: [],
        markModified: vi.fn(),
        save: vi.fn().mockResolvedValue(true),
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .post("/api/user/custom-recipes")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          title: "My Garlic Pasta",
          category: "Vegetarian",
          cookTime: "15 min",
          isFavorite: true,
          ingredients: ["Garlic", "Pasta", "Olive Oil"],
          instructions: ["Boil pasta", "Saute garlic", "Mix"],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.recipe.title).toBe("My Garlic Pasta");
      expect(mockUser.customRecipes).toHaveLength(1);
      expect(mockUser.savedRecipes).toHaveLength(1);
    });

    it("should delete a custom recipe", async () => {
      const mockUser = {
        _id: testUserId,
        customRecipes: [{ id: "custom_1", title: "My Recipe" }],
        savedRecipes: [{ id: "custom_1", title: "My Recipe" }],
        markModified: vi.fn(),
        save: vi.fn().mockResolvedValue(true),
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .delete("/api/user/custom-recipes/custom_1")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockUser.customRecipes).toHaveLength(0);
      expect(mockUser.savedRecipes).toHaveLength(0);
    });
  });
});
