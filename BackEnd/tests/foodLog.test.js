import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_super_secret_key_1234567890_at_least_32_characters";
process.env.MONGODB_URI = "mongodb://localhost:27017/cookverse_test";

import app from "../src/app.js";
import { FoodLog, User } from "../src/models/index.js";

vi.mock("../src/models/index.js", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    FoodLog: {
      findOne: vi.fn(),
      find: vi.fn(),
      create: vi.fn(),
    },
    User: {
      findById: vi.fn(),
      findOne: vi.fn(),
    },
  };
});

describe("CookVerse Daily Food Log & Calorie Counter API Suite", () => {
  const mockUserId = "660c1f2e9d2f4b001a112233";
  let authToken;

  const mockUserTargets = {
    nutritionProfile: {
      configuredThresholds: {
        dailyCalories: 2100,
        proteinGrams: 140,
        carbohydratesGrams: 230,
        fatGrams: 70,
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    authToken = jwt.sign(
      { id: mockUserId, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
  });

  describe("GET /api/food-log", () => {
    it("1. should reject request when unauthenticated", async () => {
      const res = await request(app).get("/api/food-log");
      expect(res.status).toBe(401);
    });

    it("2. should reject request with malformed date parameter", async () => {
      const res = await request(app)
        .get("/api/food-log?date=invalid-date")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("YYYY-MM-DD");
    });

    it("3. should return daily log and calculate remaining calories", async () => {
      User.findById = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(mockUserTargets),
        }),
      });

      const mockLog = {
        date: "2026-11-16",
        entries: [
          {
            _id: "item1",
            name: "Oatmeal with Blueberries",
            mealType: "breakfast",
            calories: 320,
            protein: 12,
            carbs: 54,
            fat: 6,
          },
        ],
        summary: {
          totalCalories: 320,
          totalProtein: 12,
          totalCarbs: 54,
          totalFat: 6,
          meals: {
            breakfast: { calories: 320, protein: 12, carbs: 54, fat: 6, itemsCount: 1 },
            lunch: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
            snacks: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
            dinner: { calories: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 },
          },
        },
      };

      FoodLog.findOne = vi.fn().mockResolvedValue(mockLog);

      const res = await request(app)
        .get("/api/food-log?date=2026-11-16")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.date).toBe("2026-11-16");
      expect(res.body.data.targets.dailyCalories).toBe(2100);
      expect(res.body.data.remainingCalories).toBe(1780); // 2100 - 320
      expect(res.body.data.summary.totalCalories).toBe(320);
    });
  });

  describe("POST /api/food-log/item", () => {
    it("4. should reject item with invalid mealType", async () => {
      const res = await request(app)
        .post("/api/food-log/item")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          date: "2026-11-16",
          item: {
            name: "Greek Yogurt",
            mealType: "midnight_snack", // invalid enum
            calories: 150,
          },
        });

      expect(res.status).toBe(400);
      expect(res.body.message.toLowerCase()).toContain("breakfast");
    });

    it("5. should successfully add food item and return updated log", async () => {
      User.findById = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(mockUserTargets),
        }),
      });

      const mockEntries = [];
      const mockLogInstance = {
        userId: mockUserId,
        date: "2026-11-16",
        entries: mockEntries,
        save: vi.fn().mockResolvedValue(true),
        get summary() {
          return {
            totalCalories: 450,
            totalProtein: 30,
            totalCarbs: 10,
            totalFat: 15,
            meals: {
              lunch: { calories: 450, protein: 30, carbs: 10, fat: 15, itemsCount: 1 },
            },
          };
        },
      };

      FoodLog.findOne = vi.fn().mockResolvedValue(mockLogInstance);

      const res = await request(app)
        .post("/api/food-log/item")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          date: "2026-11-16",
          item: {
            name: "Grilled Chicken Salad",
            mealType: "lunch",
            calories: 450,
            protein: 30,
            carbs: 10,
            fat: 15,
            source: "manual",
          },
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(mockLogInstance.save).toHaveBeenCalled();
    });
  });

  describe("DELETE /api/food-log/item/:itemId", () => {
    it("6. should delete food item by id and return updated totals", async () => {
      User.findById = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(mockUserTargets),
        }),
      });

      const itemId = "660c1f2e9d2f4b001a119999";
      const mockLogInstance = {
        userId: mockUserId,
        date: "2026-11-16",
        entries: [
          {
            _id: { toString: () => itemId },
            name: "Apple",
            mealType: "snacks",
            calories: 95,
          },
        ],
        save: vi.fn().mockResolvedValue(true),
        get summary() {
          return {
            totalCalories: 0,
            totalProtein: 0,
            totalCarbs: 0,
            totalFat: 0,
            meals: {},
          };
        },
      };

      FoodLog.findOne = vi.fn().mockResolvedValue(mockLogInstance);

      const res = await request(app)
        .delete(`/api/food-log/item/${itemId}?date=2026-11-16`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockLogInstance.entries.length).toBe(0);
      expect(mockLogInstance.save).toHaveBeenCalled();
    });
  });

  describe("GET /api/food-log/trends", () => {
    it("7. should return multi-day nutrition trend aggregation", async () => {
      User.findById = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(mockUserTargets),
        }),
      });

      FoodLog.find = vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          {
            date: "2026-11-15",
            entries: [{ calories: 1800, protein: 110, carbs: 190, fat: 55 }],
          },
        ]),
      });

      const res = await request(app)
        .get("/api/food-log/trends?days=7")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.trends)).toBe(true);
      expect(res.body.data.trends.length).toBe(7);
    });
  });
});
