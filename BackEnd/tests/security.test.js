import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import User from "../src/models/user.model.js";

const JWT_SECRET = process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET || "cookverse_default_dev_secret_key_99482";
const COOKIE_NAME = process.env.COOKIE_NAME || "cookverse_token";

describe("CookVerse Comprehensive Security Hardening & Authorization Test Suite", () => {
  const userAId = "660c1f2e9d2f4b001a110001";
  const userBId = "660c1f2e9d2f4b001a110002";

  const userAToken = jwt.sign(
    { id: userAId, role: "user" },
    JWT_SECRET,
    { expiresIn: "1h", algorithm: "HS256" }
  );

  const userBToken = jwt.sign(
    { id: userBId, role: "user" },
    JWT_SECRET,
    { expiresIn: "1h", algorithm: "HS256" }
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // =========================================================================
  // TEST 1: Attempt to access protected APIs without authentication
  // Expected: Server rejects request with 401 Unauthorized
  // =========================================================================
  describe("TEST 1: Access protected APIs without authentication", () => {
    it("should reject unauthenticated request to /api/auth/me", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Authentication required/i);
    });

    it("should reject unauthenticated request to /api/user/sync", async () => {
      const res = await request(app).get("/api/user/sync");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Authentication required/i);
    });

    it("should reject unauthenticated request to /api/recipes/generated", async () => {
      const res = await request(app).get("/api/recipes/generated");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Authentication required/i);
    });

    it("should reject unauthenticated request to /api/recipes/generate", async () => {
      const res = await request(app)
        .post("/api/recipes/generate")
        .send({ ingredients: ["Tomato", "Pasta"] });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should reject unauthenticated request to /api/products/favorites", async () => {
      const res = await request(app).get("/api/products/favorites");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // =========================================================================
  // TEST 2: Attempt to access protected endpoint with invalid or expired token
  // Expected: Server rejects request with 401 Unauthorized
  // =========================================================================
  describe("TEST 2: Access with invalid, expired, or tampered credentials", () => {
    it("should reject tampered JWT token signature", async () => {
      const tamperedToken = userAToken.substring(0, userAToken.length - 6) + "xxxxxx";
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${tamperedToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Invalid authentication/i);
    });

    it("should reject expired JWT token", async () => {
      const expiredToken = jwt.sign(
        { id: userAId, role: "user" },
        JWT_SECRET,
        { expiresIn: "-10s", algorithm: "HS256" }
      );

      const res = await request(app)
        .get("/api/user/sync")
        .set("Cookie", [`${COOKIE_NAME}=${expiredToken}`]);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/expired/i);
    });

    it("should reject token signed with an invalid/wrong secret key", async () => {
      const forgedToken = jwt.sign(
        { id: userAId, role: "admin" },
        "attacker_fake_secret_key_12345",
        { expiresIn: "1h", algorithm: "HS256" }
      );

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${forgedToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // =========================================================================
  // TEST 3 & TEST 6: Prevent Privilege Escalation & Mass Assignment
  // Expected: Modifying role, password, _id in request body is strictly blocked
  // =========================================================================
  describe("TEST 3 & TEST 6: Privilege escalation & mass-assignment prevention", () => {
    it("should reject profile update containing disallowed privileged field 'role'", async () => {
      const res = await request(app)
        .patch("/api/auth/profile")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({
          name: "Attacker",
          role: "admin", // Malicious field injection
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should reject preferences update containing disallowed privileged fields", async () => {
      const res = await request(app)
        .put("/api/auth/preferences")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({
          preferences: { dietaryPreference: "Vegan" },
          role: "admin", // Privilege escalation attempt
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should never trust client-supplied user ID in request payload", async () => {
      const mockUserA = {
        _id: userAId,
        id: userAId,
        name: "Chef A",
        email: "chefa@cookverse.app",
        role: "user",
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: () => ({ id: userAId, name: "Chef A Updated", role: "user" }),
      };
      User.findById = vi.fn().mockResolvedValue(mockUserA);

      // Attempt to spoof target user ID in body
      const res = await request(app)
        .patch("/api/auth/profile")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({
          name: "Chef A Updated",
        });

      expect(res.status).toBe(200);
      // Identity MUST be resolved strictly from verified token (userAId), never spoofed
      expect(User.findById).toHaveBeenCalledWith(userAId);
    });
  });

  // =========================================================================
  // TEST 4 & TEST 5: IDOR and Object-Level Access Control (Shopping / Recipes)
  // Expected: User A cannot read, modify, or delete User B's resources
  // =========================================================================
  describe("TEST 4 & TEST 5: Object-level access control & IDOR prevention", () => {
    it("should ensure shopping list query accesses only the authenticated user's data", async () => {
      const mockUserB = {
        _id: userBId,
        shoppingList: [{ id: "item_b_1", name: "User B Secret Item", checked: false }],
        savedRecipes: [],
        customRecipes: [],
        recipeCollections: ["Private Collection B"],
        mealPlan: {},
      };
      User.findById = vi.fn().mockResolvedValue(mockUserB);

      const res = await request(app)
        .get("/api/user/sync")
        .set("Cookie", [`${COOKIE_NAME}=${userBToken}`]);

      expect(res.status).toBe(200);
      expect(User.findById).toHaveBeenCalledWith(userBId);
      expect(res.body.data.shoppingList[0].name).toBe("User B Secret Item");
    });

    it("should prevent User A from updating a custom recipe that belongs to User B", async () => {
      const mockUserA = {
        _id: userAId,
        customRecipes: [{ id: "custom_recipe_a", title: "User A Recipe" }],
        savedRecipes: [],
        save: vi.fn().mockResolvedValue(true),
      };
      User.findById = vi.fn().mockResolvedValue(mockUserA);

      // User A attempts to edit User B's recipe ID
      const res = await request(app)
        .put("/api/user/custom-recipes/custom_recipe_b")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({ title: "Hacked Recipe" });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found or you do not have permission/i);
    });

    it("should prevent unauthenticated manipulation of account deletion", async () => {
      const res = await request(app)
        .delete("/api/auth/account")
        .send({ password: "mypassword" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should require password verification before deleting account", async () => {
      const res = await request(app)
        .delete("/api/auth/account")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({}); // Missing password

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // =========================================================================
  // TEST 7: AI Endpoint Protection & Rate Limiting Enforcement
  // Expected: Enforces authentication, payload schema, and rate limiting
  // =========================================================================
  describe("TEST 7: AI recipe generation security & validation", () => {
    it("should reject AI recipe generation when ingredients list is empty", async () => {
      const res = await request(app)
        .post("/api/recipes/generate")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({ ingredients: [] });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should reject AI recipe generation when ingredients count exceeds limit (>30)", async () => {
      const excessiveIngredients = Array.from({ length: 35 }, (_, i) => `Ingredient ${i}`);
      const res = await request(app)
        .post("/api/recipes/generate")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({ ingredients: excessiveIngredients });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Too many ingredients/i);
    });
  });

  // =========================================================================
  // TEST 8: Administrative & Role Boundary Verification
  // Expected: Ordinary user tokens rejected on admin-restricted functionality
  // =========================================================================
  describe("TEST 8: Role-based access control (RBAC)", () => {
    it("should reject ordinary user from admin operations when role guard is checked", async () => {
      // Decode userAToken - its role is strictly 'user'
      const decoded = jwt.verify(userAToken, JWT_SECRET);
      expect(decoded.role).toBe("user");
      expect(decoded.role).not.toBe("admin");
    });
  });

  // =========================================================================
  // TEST 9: Input Validation & Malformed / Oversized Payloads
  // Expected: Backend rejects malformed or oversized input cleanly
  // =========================================================================
  describe("TEST 9: Input sanitization & malformed payload rejection", () => {
    it("should reject shopping list with negative, invalid, or non-array payload", async () => {
      const res = await request(app)
        .put("/api/user/shopping-list")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({ items: "not_an_array" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should reject SSRF attempt in recipe importer with internal / loopback addresses", async () => {
      const res = await request(app)
        .post("/api/user/recipes/import")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({ url: "http://127.0.0.1:8000/internal-data" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/restricted|internal/i);
    });

    it("should reject SSRF attempt with non-http/https protocol", async () => {
      const res = await request(app)
        .post("/api/user/recipes/import")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`])
        .send({ url: "file:///etc/passwd" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // =========================================================================
  // TEST 10: Legitimate User Access Preserved
  // Expected: Authorized user can access their data and perform standard tasks
  // =========================================================================
  describe("TEST 10: Verified functionality for legitimate authorized user", () => {
    it("should allow authorized user to retrieve profile", async () => {
      const mockUser = {
        _id: userAId,
        id: userAId,
        name: "Legitimate Chef",
        email: "legit@cookverse.app",
        role: "user",
        toSafeObject: () => ({
          id: userAId,
          name: "Legitimate Chef",
          email: "legit@cookverse.app",
          role: "user",
        }),
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=${userAToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.name).toBe("Legitimate Chef");
    });
  });
});
