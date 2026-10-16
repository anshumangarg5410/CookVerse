import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import { BrevoEmailService } from "../src/services/brevo.service.js";
import { EmailService } from "../src/services/email.service.js";
import {
  renderWelcomeEmail,
  getFrontendBaseUrl,
  getRobotChefImageUrl,
} from "../src/utils/welcomeTemplateRenderer.js";

// Mock User model methods
vi.mock("../src/models/user.model.js");

describe("CookVerse Brevo Welcome Email Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ─────────────────────────────────────────────────────────────
  // 1. TEMPLATE RENDERING & SANITIZATION
  // ─────────────────────────────────────────────────────────────
  describe("Welcome Email Template Renderer", () => {
    it("1. should render welcome email replacing all placeholders with real user data", () => {
      const mockUser = {
        id: "660c1f2e9d2f4b001a118899",
        name: "Samantha Chef",
        email: "samantha@example.com",
        createdAt: new Date("2026-10-16T12:00:00Z"),
      };

      const { subject, html, text } = renderWelcomeEmail({
        user: mockUser,
        frontendUrl: "https://cookverse.com",
      });

      expect(subject).toContain("Welcome to CookVerse!");
      expect(html).toContain("Samantha Chef");
      expect(html).toContain("samantha@example.com");
      expect(html).toContain("660c1f2e9d2f4b001a118899");
      expect(html).toContain("https://cookverse.com/dashboard");
      expect(html).toContain("https://cookverse.com/recipes");
      expect(html).toContain("https://cookverse.com/meal-planner");
      expect(html).toContain("https://cookverse.com/#faq");
      expect(html).toContain("https://cookverse.com/#privacy");
      expect(html).toContain("https://cookverse.com/#contact");

      // Verify no unresolved template placeholders remain
      expect(html).not.toMatch(/\{\{[a-zA-Z0-9_]+\}\}/);

      // Verify plain-text fallback content
      expect(text).toContain("Welcome to CookVerse!");
      expect(text).toContain("Samantha Chef");
      expect(text).toContain("samantha@example.com");
    });

    it("2. should safely escape malicious HTML tags in user-provided fields", () => {
      const xssUser = {
        id: "660c1f2e9d2f4b001a118899",
        name: '<script>alert("hacked")</script>',
        email: 'test"><img src=x onerror=alert(1)>@example.com',
      };

      const { html } = renderWelcomeEmail({ user: xssUser });

      expect(html).not.toContain("<script>");
      expect(html).toContain("&lt;script&gt;");
      expect(html).not.toContain('<img src=x');
      expect(html).toContain("&lt;img");
    });

    it("3. should never include sensitive authentication tokens or passwords in email", () => {
      const sensitiveUser = {
        name: "Chef",
        email: "chef@example.com",
        password: "MySuperSecretPassword123!",
        token: "jwt.mock.secret.token",
      };

      const { html, text } = renderWelcomeEmail({ user: sensitiveUser });

      expect(html).not.toContain("MySuperSecretPassword123!");
      expect(html).not.toContain("jwt.mock.secret.token");
      expect(text).not.toContain("MySuperSecretPassword123!");
    });

    it("4. should provide a valid https robot chef image url", () => {
      const url = getRobotChefImageUrl();
      expect(url).toMatch(/^https:\/\//);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 2. BREVO SERVICE CONFIGURATION
  // ─────────────────────────────────────────────────────────────
  describe("Brevo Service Configuration", () => {
    it("should retrieve verified sender configuration", () => {
      expect(BrevoEmailService.getSenderName()).toBe("CookVerse_Official");
      expect(BrevoEmailService.getSenderEmail()).toBe("cookverse5410@gmail.com");
    });

    it("should handle missing Brevo API key safely without throwing", async () => {
      const originalKey = process.env.BREVO_API;
      const originalAltKey = process.env.BREAVO_API;
      delete process.env.BREVO_API;
      delete process.env.BREAVO_API;
      delete process.env.BREVO_API_KEY;

      const result = await BrevoEmailService.sendWelcomeEmail({
        email: "someone@example.com",
        name: "Someone",
      });

      expect(result.success).toBe(false);
      expect(result.reason).toBe("missing_api_key");

      if (originalKey) process.env.BREVO_API = originalKey;
      if (originalAltKey) process.env.BREAVO_API = originalAltKey;
    });

    it("should handle missing recipient safely", async () => {
      const result = await BrevoEmailService.sendWelcomeEmail(null);
      expect(result.success).toBe(false);
      expect(result.reason).toBe("missing_recipient");
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 3. REGISTRATION INTEGRATION & MULTI-PROVIDER DISPATCH
  // ─────────────────────────────────────────────────────────────
  describe("Registration Flow Multi-Provider Dispatch", () => {
    it("1. successful registration triggers BOTH Brevo welcome email AND Resend admin notification", async () => {
      const welcomeSpy = vi.spyOn(BrevoEmailService, "triggerWelcomeEmail");
      const adminNotifySpy = vi.spyOn(EmailService, "triggerRegistrationNotification");

      User.findOne = vi.fn().mockResolvedValue(null);
      User.create = vi.fn().mockResolvedValue({
        _id: "660c1f2e9d2f4b001a117766",
        name: "Welcome Tester",
        email: "welcome_test@example.com",
        role: "user",
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a117766",
          name: "Welcome Tester",
          email: "welcome_test@example.com",
          role: "user",
        }),
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Welcome Tester",
        email: "welcome_test@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(201);

      // Verify Brevo welcome email triggered for user
      expect(welcomeSpy).toHaveBeenCalledTimes(1);
      expect(welcomeSpy).toHaveBeenCalledWith(
        expect.objectContaining({ email: "welcome_test@example.com" })
      );

      // Verify separate Resend admin notification triggered
      expect(adminNotifySpy).toHaveBeenCalledTimes(1);
      expect(adminNotifySpy).toHaveBeenCalledWith(
        expect.objectContaining({ email: "welcome_test@example.com" }),
        expect.anything()
      );
    });

    it("2. failed registration validation does NOT trigger Brevo welcome email", async () => {
      const welcomeSpy = vi.spyOn(BrevoEmailService, "triggerWelcomeEmail");
      const adminNotifySpy = vi.spyOn(EmailService, "triggerRegistrationNotification");

      const res = await request(app).post("/api/auth/register").send({
        name: "A", // too short
        email: "invalid-email",
        password: "123",
      });

      expect(res.status).toBe(400);
      expect(welcomeSpy).not.toHaveBeenCalled();
      expect(adminNotifySpy).not.toHaveBeenCalled();
    });

    it("3. duplicate account registration does NOT trigger Brevo welcome email", async () => {
      const welcomeSpy = vi.spyOn(BrevoEmailService, "triggerWelcomeEmail");

      User.findOne = vi.fn().mockResolvedValue({
        _id: "660c1f2e9d2f4b001a117766",
        email: "existing@example.com",
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Existing User",
        email: "existing@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(409);
      expect(welcomeSpy).not.toHaveBeenCalled();
    });

    it("4. database failure does NOT trigger Brevo welcome email", async () => {
      const welcomeSpy = vi.spyOn(BrevoEmailService, "triggerWelcomeEmail");

      User.findOne = vi.fn().mockResolvedValue(null);
      User.create = vi.fn().mockRejectedValue(new Error("Database disconnected"));

      const res = await request(app).post("/api/auth/register").send({
        name: "Valid User",
        email: "valid@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(500);
      expect(welcomeSpy).not.toHaveBeenCalled();
    });
  });
});
