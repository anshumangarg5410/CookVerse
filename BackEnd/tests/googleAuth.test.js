import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import axios from "axios";

// Set environment for testing before importing app
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_super_secret_key_1234567890_at_least_32_characters";
process.env.MONGODB_URI = "mongodb://localhost:27017/cookverse_test";

import app from "../src/app.js";
import User from "../src/models/user.model.js";

vi.mock("../src/models/user.model.js");
vi.mock("axios");

describe("CookVerse Google OAuth 2.0 API Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
  });

  describe("GET /api/auth/google (Initiation)", () => {
    it("1. should redirect to frontend login with error if credentials not configured", async () => {
      const res = await request(app).get("/api/auth/google");
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("/login?error=");
    });

    it("2. should redirect to Google OAuth authorization endpoint when configured", async () => {
      process.env.GOOGLE_CLIENT_ID = "mock-google-client-id.apps.googleusercontent.com";
      process.env.GOOGLE_CLIENT_SECRET = "mock-google-client-secret";
      process.env.GOOGLE_CALLBACK_URL = "http://localhost:8000/api/auth/google/callback";

      const res = await request(app).get("/api/auth/google?returnTo=http://localhost:5173");
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("accounts.google.com/o/oauth2/v2/auth");
      expect(res.headers.location).toContain("client_id=mock-google-client-id.apps.googleusercontent.com");
      expect(res.headers.location).toContain("redirect_uri=http%3A%2F%2Flocalhost%3A8000%2Fapi%2Fauth%2Fgoogle%2Fcallback");
      expect(res.headers.location).toContain("response_type=code");
      expect(res.headers.location).toContain("scope=openid+email+profile");
    });
  });

  describe("GET /api/auth/google/callback (Callback)", () => {
    it("3. should handle user cancellation error from Google gracefully", async () => {
      const res = await request(app).get("/api/auth/google/callback?error=access_denied");
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("/login?error=");
      expect(res.headers.location).toContain("Google+login+was+cancelled");
    });

    it("4. should handle missing code parameter gracefully", async () => {
      const res = await request(app).get("/api/auth/google/callback");
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("/login?error=");
      expect(res.headers.location).toContain("Authorization+code+was+not+provided");
    });

    it("5. should successfully exchange code, authenticate user, and redirect with token", async () => {
      process.env.GOOGLE_CLIENT_ID = "mock-google-client-id.apps.googleusercontent.com";
      process.env.GOOGLE_CLIENT_SECRET = "mock-google-client-secret";
      process.env.FRONTEND_URL = "http://localhost:5173";

      // Mock token exchange
      axios.post.mockResolvedValueOnce({
        data: {
          access_token: "mock-google-access-token",
          id_token: "mock-google-id-token",
        },
      });

      // Mock profile retrieval
      axios.get.mockResolvedValueOnce({
        data: {
          sub: "google-uid-99999",
          email: "chef.google@example.com",
          name: "Google Chef",
          picture: "https://example.com/avatar.jpg",
        },
      });

      // Mock User lookup: user doesn't exist yet
      User.findOne = vi.fn().mockResolvedValue(null);

      const mockCreatedUser = {
        _id: "660c1f2e9d2f4b001a998877",
        name: "Google Chef",
        email: "chef.google@example.com",
        role: "user",
        avatarUrl: "https://example.com/avatar.jpg",
        onboardingCompleted: false,
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a998877",
          name: "Google Chef",
          email: "chef.google@example.com",
          role: "user",
          avatarUrl: "https://example.com/avatar.jpg",
          onboardingCompleted: false,
        }),
      };
      User.create = vi.fn().mockResolvedValue(mockCreatedUser);

      const res = await request(app).get("/api/auth/google/callback?code=mock_auth_code_123");
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("http://localhost:5173/auth/callback?token=");
      expect(res.headers["set-cookie"]).toBeDefined();
    });

    it("6. should redirect to mobile deep link with token when returnTo is a custom app scheme", async () => {
      process.env.GOOGLE_CLIENT_ID = "mock-google-client-id.apps.googleusercontent.com";
      process.env.GOOGLE_CLIENT_SECRET = "mock-google-client-secret";

      axios.post.mockResolvedValueOnce({
        data: {
          access_token: "mock-google-access-token",
          id_token: "mock-google-id-token",
        },
      });

      axios.get.mockResolvedValueOnce({
        data: {
          sub: "google-uid-12345",
          email: "mobile.chef@example.com",
          name: "Mobile Chef",
          picture: "https://example.com/mobile-avatar.jpg",
        },
      });

      User.findOne = vi.fn().mockResolvedValue(null);
      User.create = vi.fn().mockResolvedValue({
        _id: "660c1f2e9d2f4b001a114455",
        name: "Mobile Chef",
        email: "mobile.chef@example.com",
        role: "user",
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a114455",
          name: "Mobile Chef",
          email: "mobile.chef@example.com",
          role: "user",
        }),
      });

      const statePayload = {
        returnTo: "cookverse://auth/callback",
        nonce: "test_nonce_123",
      };
      const state = Buffer.from(JSON.stringify(statePayload)).toString("base64url");

      const res = await request(app).get(`/api/auth/google/callback?code=mock_code&state=${state}`);
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("cookverse://auth/callback?token=");
    });
  });
});
