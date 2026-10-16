import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

// Set environment for testing before importing app
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_super_secret_key_1234567890_at_least_32_characters";
process.env.MONGODB_URI = "mongodb://localhost:27017/cookverse_test";

import app from "../src/app.js";
import User from "../src/models/user.model.js";

const COOKIE_NAME = process.env.COOKIE_NAME || "cookverse_token";
const JWT_SECRET = process.env.JWT_SECRET;

// Mock User model methods
vi.mock("../src/models/user.model.js");

describe("CookVerse Authentication API Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ───────────────────────────────────────────────
  // 1. REGISTRATION TESTS
  // ───────────────────────────────────────────────
  describe("POST /api/auth/register", () => {
    it("1. should register a new user successfully", async () => {
      // Mock existing check: user doesn't exist
      User.findOne = vi.fn().mockResolvedValue(null);

      // Mock user creation
      const mockCreatedUser = {
        _id: "660c1f2e9d2f4b001a112233",
        name: "Anshuman",
        email: "anshuman@example.com",
        role: "user",
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a112233",
          name: "Anshuman",
          email: "anshuman@example.com",
          role: "user",
        }),
      };
      User.create = vi.fn().mockResolvedValue(mockCreatedUser);

      const res = await request(app).post("/api/auth/register").send({
        name: "Anshuman",
        email: "anshuman@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe("anshuman@example.com");
      expect(res.body.data.user.password).toBeUndefined();
    });

    it("1b. should register a new user with dietaryExclusions and allergies", async () => {
      User.findOne = vi.fn().mockResolvedValue(null);

      let createdData = null;
      User.create = vi.fn().mockImplementation((data) => {
        createdData = data;
        return {
          _id: "660c1f2e9d2f4b001a112244",
          ...data,
          toSafeObject: () => ({
            id: "660c1f2e9d2f4b001a112244",
            name: data.name,
            email: data.email,
            role: data.role,
            preferences: data.preferences,
          }),
        };
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Chef Maya",
        email: "maya@example.com",
        password: "StrongPassword123!",
        dietaryExclusions: ["Pork", "Alcohol"],
        allergies: ["Peanuts", "Gluten"],
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(createdData.preferences.dietaryExclusions).toEqual(["Pork", "Alcohol"]);
      expect(createdData.preferences.allergies).toEqual(["Peanuts", "Gluten"]);
      expect(res.body.data.user.preferences.dietaryExclusions).toEqual(["Pork", "Alcohol"]);
      expect(res.body.data.user.preferences.allergies).toEqual(["Peanuts", "Gluten"]);
    });

    it("2. should reject registration with an existing email", async () => {
      User.findOne = vi.fn().mockResolvedValue({ email: "existing@example.com" });

      const res = await request(app).post("/api/auth/register").send({
        name: "Another User",
        email: "existing@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("already exists");
    });

    it("3. should reject registration with invalid input (short password, bad email)", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "A", // too short (min 2)
        email: "not-an-email",
        password: "123", // too short (min 6)
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toBeDefined();
    });
  });

  // ───────────────────────────────────────────────
  // 2. LOGIN TESTS
  // ───────────────────────────────────────────────
  describe("POST /api/auth/login", () => {
    it("4. should log in successfully and set HttpOnly cookie", async () => {
      const mockUser = {
        _id: "660c1f2e9d2f4b001a112233",
        name: "Anshuman",
        email: "anshuman@example.com",
        role: "user",
        comparePassword: vi.fn().mockResolvedValue(true),
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a112233",
          name: "Anshuman",
          email: "anshuman@example.com",
          role: "user",
        }),
      };

      User.findOne = vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "anshuman@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe("anshuman@example.com");

      // Verify Set-Cookie header contains HttpOnly cookie
      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain(COOKIE_NAME);
      expect(cookies[0].toLowerCase()).toContain("httponly");
    });

    it("5. should reject login with an incorrect password", async () => {
      const mockUser = {
        _id: "660c1f2e9d2f4b001a112233",
        email: "anshuman@example.com",
        comparePassword: vi.fn().mockResolvedValue(false),
      };

      User.findOne = vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "anshuman@example.com",
        password: "WrongPassword!",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid email or password.");
    });

    it("6. should reject login with an unknown email", async () => {
      User.findOne = vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue(null),
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "unknown@example.com",
        password: "SomePassword123!",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid email or password.");
    });
  });

  // ───────────────────────────────────────────────
  // 3. CURRENT USER & PROTECTED ROUTE TESTS
  // ───────────────────────────────────────────────
  describe("GET /api/auth/me", () => {
    it("7. should reject /api/auth/me without authentication", async () => {
      const res = await request(app).get("/api/auth/me");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Authentication required");
    });

    it("8. should return user profile with valid Bearer token", async () => {
      const token = jwt.sign(
        { id: "660c1f2e9d2f4b001a112233", role: "user" },
        JWT_SECRET,
        { expiresIn: "1h", algorithm: "HS256" }
      );

      const mockUser = {
        _id: "660c1f2e9d2f4b001a112233",
        name: "Anshuman",
        email: "anshuman@example.com",
        role: "user",
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a112233",
          name: "Anshuman",
          email: "anshuman@example.com",
          role: "user",
        }),
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.id).toBe("660c1f2e9d2f4b001a112233");
    });

    it("9. should return user profile with valid HttpOnly cookie", async () => {
      const token = jwt.sign(
        { id: "660c1f2e9d2f4b001a112233", role: "user" },
        JWT_SECRET,
        { expiresIn: "1h", algorithm: "HS256" }
      );

      const mockUser = {
        _id: "660c1f2e9d2f4b001a112233",
        name: "Anshuman",
        email: "anshuman@example.com",
        role: "user",
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a112233",
          name: "Anshuman",
          email: "anshuman@example.com",
          role: "user",
        }),
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=${token}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.name).toBe("Anshuman");
    });

    it("10. should reject /api/auth/me with an invalid token", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid.malformed.token");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("11. should reject /api/auth/me with an expired token", async () => {
      const expiredToken = jwt.sign(
        { id: "660c1f2e9d2f4b001a112233", role: "user" },
        JWT_SECRET,
        { expiresIn: "0s", algorithm: "HS256" }
      );

      // Brief delay to ensure expiry
      await new Promise((r) => setTimeout(r, 50));

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("expired");
    });
  });

  // ───────────────────────────────────────────────
  // 4. LOGOUT TESTS
  // ───────────────────────────────────────────────
  describe("POST /api/auth/logout", () => {
    it("12. should clear authentication cookie and return success", async () => {
      const res = await request(app).post("/api/auth/logout");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Logged out successfully.");

      // Check cookie clearing in Set-Cookie header
      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      const cookieStr = cookies[0];
      expect(cookieStr).toContain(COOKIE_NAME);
      // Cleared cookie should expire in the past or have empty/deleted value
      expect(cookieStr).toMatch(/(Expires=Thu, 01 Jan 1970|Max-Age=0)/i);
    });
  });

  // ───────────────────────────────────────────────
  // PREFERENCES & ONBOARDING TESTS
  // ───────────────────────────────────────────────
  describe("GET & PUT /api/auth/preferences", () => {
    it("should update and persist onboarding preferences and mark onboarding complete", async () => {
      const token = jwt.sign(
        { id: "660c1f2e9d2f4b001a112233", role: "user" },
        JWT_SECRET,
        { expiresIn: "1h", algorithm: "HS256" }
      );

      const mockUser = {
        _id: "660c1f2e9d2f4b001a112233",
        name: "Anshuman",
        email: "anshuman@example.com",
        role: "user",
        onboardingCompleted: false,
        preferences: {},
        markModified: vi.fn(),
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: function () {
          return {
            id: "660c1f2e9d2f4b001a112233",
            name: this.name,
            email: this.email,
            onboardingCompleted: this.onboardingCompleted,
            preferences: this.preferences,
          };
        },
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .put("/api/auth/preferences")
        .set("Cookie", [`${COOKIE_NAME}=${token}`])
        .send({
          onboardingCompleted: true,
          preferences: {
            dietaryPreference: "Vegan",
            dietaryExclusions: ["peanuts"],
            allergies: ["shellfish"],
            healthGoals: ["build_muscle"],
            favoriteCuisines: ["Indian", "Italian"],
            cookingExperience: "Intermediate",
            preferredCookingTime: "under_30_minutes",
            usualServings: "2-3",
          },
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.onboardingCompleted).toBe(true);
      expect(res.body.data.user.preferences.dietaryPreference).toBe("Vegan");
    });

    it("should allow skipping preferences and persist unset/null fields with onboardingCompleted: true", async () => {
      const token = jwt.sign(
        { id: "660c1f2e9d2f4b001a112233", role: "user" },
        JWT_SECRET,
        { expiresIn: "1h", algorithm: "HS256" }
      );

      const mockUser = {
        _id: "660c1f2e9d2f4b001a112233",
        name: "Anshuman",
        email: "anshuman@example.com",
        role: "user",
        onboardingCompleted: false,
        preferences: {
          dietaryPreference: null,
          dietaryExclusions: [],
          allergies: [],
          healthGoals: [],
          favoriteCuisines: [],
          cookingExperience: null,
          preferredCookingTime: null,
          usualServings: null,
        },
        dietaryPreferences: [],
        markModified: vi.fn(),
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: function () {
          return {
            id: "660c1f2e9d2f4b001a112233",
            name: this.name,
            email: this.email,
            onboardingCompleted: this.onboardingCompleted,
            preferences: this.preferences,
          };
        },
      };
      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .put("/api/auth/preferences")
        .set("Cookie", [`${COOKIE_NAME}=${token}`])
        .send({
          onboardingCompleted: true,
          preferences: {
            dietaryPreference: null,
            dietaryExclusions: [],
            allergies: [],
            healthGoals: [],
            favoriteCuisines: [],
            cookingExperience: null,
            preferredCookingTime: null,
            usualServings: null,
          },
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.onboardingCompleted).toBe(true);
      expect(res.body.data.user.preferences.dietaryPreference).toBeNull();
      expect(res.body.data.user.preferences.favoriteCuisines).toEqual([]);
    });

    it("should allow editing preferences later without recreating user account", async () => {
      const token = jwt.sign(
        { id: "660c1f2e9d2f4b001a112233", role: "user" },
        JWT_SECRET,
        { expiresIn: "1h", algorithm: "HS256" }
      );

      const mockExistingUser = {
        _id: "660c1f2e9d2f4b001a112233",
        name: "Anshuman",
        email: "anshuman@example.com",
        role: "user",
        onboardingCompleted: true,
        preferences: {
          dietaryPreference: null,
          dietaryExclusions: [],
          allergies: [],
          healthGoals: [],
          favoriteCuisines: [],
          cookingExperience: null,
          preferredCookingTime: null,
          usualServings: null,
        },
        dietaryPreferences: [],
        markModified: vi.fn(),
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: function () {
          return {
            id: "660c1f2e9d2f4b001a112233",
            name: this.name,
            email: this.email,
            onboardingCompleted: this.onboardingCompleted,
            preferences: this.preferences,
            dietaryPreferences: this.dietaryPreferences,
          };
        },
      };
      User.findById = vi.fn().mockResolvedValue(mockExistingUser);

      // User later chooses "Pescatarian" and adds favorite cuisines in Settings
      const res = await request(app)
        .put("/api/auth/preferences")
        .set("Cookie", [`${COOKIE_NAME}=${token}`])
        .send({
          preferences: {
            dietaryPreference: "Pescatarian",
            favoriteCuisines: ["Italian", "Japanese"],
          },
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.id).toBe("660c1f2e9d2f4b001a112233");
      expect(res.body.data.user.preferences.dietaryPreference).toBe("Pescatarian");
      expect(res.body.data.user.dietaryPreferences).toEqual(["Pescatarian"]);
      expect(res.body.data.user.preferences.favoriteCuisines).toEqual(["Italian", "Japanese"]);
      expect(mockExistingUser.save).toHaveBeenCalled();
    });
  });

  // ───────────────────────────────────────────────
  // 5. FORGOT & RESET PASSWORD TESTS
  // ───────────────────────────────────────────────
  describe("POST /api/auth/forgot-password & /reset-password", () => {
    it("13. should handle forgot-password gracefully for existing user", async () => {
      const mockUser = {
        email: "anshuman@example.com",
        createPasswordResetToken: vi.fn().mockReturnValue("mock_reset_token_12345"),
        save: vi.fn().mockResolvedValue(true),
      };
      User.findOne = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "anshuman@example.com" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain("password reset instructions have been sent");
    });

    it("14. should handle forgot-password safely for non-existent user", async () => {
      User.findOne = vi.fn().mockResolvedValue(null);

      const res = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "unknown@example.com" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain("password reset instructions have been sent");
    });

    it("15. should reject reset-password with invalid or expired token", async () => {
      User.findOne = vi.fn().mockResolvedValue(null);

      const res = await request(app)
        .post("/api/auth/reset-password")
        .send({ token: "expired_or_fake_token", password: "NewStrongPassword123!" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("invalid or has expired");
    });

    it("16. should reset password successfully with valid token", async () => {
      const mockUser = {
        email: "anshuman@example.com",
        password: "OldPassword123!",
        save: vi.fn().mockResolvedValue(true),
      };
      User.findOne = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .post("/api/auth/reset-password")
        .send({ token: "valid_reset_token_abc123", password: "BrandNewPassword123!" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain("Password has been reset successfully");
      expect(mockUser.password).toBe("BrandNewPassword123!");
    });
  });

  // ───────────────────────────────────────────────
  // 6. HEALTH CHECK TEST
  // ───────────────────────────────────────────────
  describe("GET /api/health", () => {
    it("17. should return health check response without exposing credentials", async () => {
      const res = await request(app).get("/api/health");

      expect([200, 503]).toContain(res.status);
      expect(res.body.status).toBeDefined();
      expect(res.body.timestamp).toBeDefined();
      expect(res.body.database).toBeDefined();
      // Ensure no credentials or URIs are leaked
      expect(JSON.stringify(res.body)).not.toContain("mongodb+srv");
      expect(JSON.stringify(res.body)).not.toContain("password");
    });
  });
});
