import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import { EmailService } from "../src/services/email.service.js";
import {
  escapeHtml,
  getUserInitials,
  formatEmailTimestamp,
  parseClientMetadata,
  renderUserNotificationEmail,
} from "../src/utils/emailTemplateRenderer.js";

// Mock User model methods
vi.mock("../src/models/user.model.js");

describe("CookVerse Resend Automated Email Notification Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ─────────────────────────────────────────────────────────────
  // 1. TEMPLATE RENDERING & SANITIZATION TESTS
  // ─────────────────────────────────────────────────────────────
  describe("Email Template Renderer & Security", () => {
    it("1. should safely escape HTML to prevent XSS / markup injection", () => {
      const maliciousInput = '<script>alert("xss")</script><img src=x onerror="steal()">';
      const escaped = escapeHtml(maliciousInput);

      expect(escaped).not.toContain("<script>");
      expect(escaped).toContain("&lt;script&gt;");
      expect(escaped).toContain("&quot;xss&quot;");
      expect(escaped).not.toContain("<img");
      expect(escaped).toContain("&lt;img");
    });

    it("2. should correctly generate user initials", () => {
      expect(getUserInitials("Anshuman Garg")).toBe("AG");
      expect(getUserInitials("Chef")).toBe("CH");
      expect(getUserInitials("   Gordon    Ramsay  ")).toBe("GR");
      expect(getUserInitials("")).toBe("CV");
      expect(getUserInitials(null)).toBe("CV");
    });

    it("3. should format timestamps with explicit timezone (IST & UTC)", () => {
      const fixedDate = new Date("2026-10-16T12:00:00.000Z");
      const formatted = formatEmailTimestamp(fixedDate);

      expect(formatted).toContain("IST");
      expect(formatted).toContain("12:00 UTC");
    });

    it("4. should render a registration email with correct headings, badges, and user info", () => {
      const user = {
        id: "660c1f2e9d2f4b001a112233",
        name: "Alice Wonderland",
        email: "alice@example.com",
        createdAt: new Date("2026-10-16T10:00:00Z"),
      };

      const { subject, html, text } = renderUserNotificationEmail({
        eventType: "registration",
        user,
        clientMetadata: {
          platform: "macOS",
          clientInfo: "Google Chrome 130",
          ipAddress: "192.168.1.1",
        },
        eventTimestamp: new Date("2026-10-16T10:05:00Z"),
        stats: {
          totalUsers: 42,
          newUsersThisWeek: 7,
          eventCountToday: 3,
        },
      });

      expect(subject).toBe("CookVerse | New User Registered");
      expect(html).toContain("NEW USER");
      expect(html).toContain("A new foodie has joined");
      expect(html).toContain("CookVerse!");
      expect(html).toContain("Alice Wonderland");
      expect(html).toContain("alice@example.com");
      expect(html).toContain("660c1f2e9d2f4b001a112233");
      expect(html).toContain("AW"); // Initials
      expect(html).toContain("42"); // Total Users
      expect(html).toContain("7"); // New this week
      expect(html).toContain("3"); // Events today
      expect(html).toContain("192.168.1.1"); // IP Address

      // Plain-text alternative
      expect(text).toContain("NEW USER");
      expect(text).toContain("Alice Wonderland");
      expect(text).toContain("alice@example.com");
    });

    it("5. should render a login email with correct headings and badges", () => {
      const user = {
        id: "660c1f2e9d2f4b001a112244",
        name: "Bob Marley",
        email: "bob@example.com",
        createdAt: new Date("2026-10-01T10:00:00Z"),
      };

      const { subject, html, text } = renderUserNotificationEmail({
        eventType: "login",
        user,
        clientMetadata: {
          platform: "Windows",
          clientInfo: "Mozilla Firefox 128",
          ipAddress: "10.0.0.1",
        },
        eventTimestamp: new Date("2026-10-16T15:00:00Z"),
        stats: {
          totalUsers: 100,
          newUsersThisWeek: 15,
          eventCountToday: 9,
        },
      });

      expect(subject).toBe("CookVerse | User Login Alert");
      expect(html).toContain("USER LOGIN");
      expect(html).toContain("A user just logged into");
      expect(html).toContain("CookVerse!");
      expect(html).toContain("Login Successful");
      expect(html).toContain("Logged In Successfully");
      expect(html).toContain("Bob Marley");
      expect(html).toContain("bob@example.com");
      expect(html).toContain("BM"); // Initials

      expect(text).toContain("USER LOGIN");
      expect(text).toContain("Bob Marley");
    });

    it("6. should handle missing metadata and statistics with safe fallbacks", () => {
      const { html } = renderUserNotificationEmail({
        eventType: "registration",
        user: {}, // Empty user
        clientMetadata: {},
        stats: {}, // Empty stats
      });

      expect(html).toContain("CookVerse Member");
      expect(html).toContain("Not available");
      expect(html).toContain("N/A"); // Total users fallback
    });

    it("7. should never expose password or secret tokens in rendered email", () => {
      const userWithSecrets = {
        name: "Eve",
        email: "eve@example.com",
        password: "SuperSecretPassword123!",
        token: "jwt.secret.token",
      };

      const { html, text } = renderUserNotificationEmail({
        eventType: "login",
        user: userWithSecrets,
      });

      expect(html).not.toContain("SuperSecretPassword123!");
      expect(html).not.toContain("jwt.secret.token");
      expect(text).not.toContain("SuperSecretPassword123!");
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 2. CLIENT METADATA EXTRACTION
  // ─────────────────────────────────────────────────────────────
  describe("Client Metadata Extraction", () => {
    it("should safely parse user-agent and platform", () => {
      const fakeReq = {
        headers: {
          "user-agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "x-forwarded-for": "203.0.113.195, 198.51.100.1",
        },
      };

      const meta = parseClientMetadata(fakeReq);
      expect(meta.platform).toBe("macOS");
      expect(meta.clientInfo).toContain("Google Chrome");
      expect(meta.ipAddress).toBe("203.0.113.195");
    });

    it("should fallback gracefully when req is undefined or empty", () => {
      const meta = parseClientMetadata(null);
      expect(meta.platform).toBe("Web / Application");
      expect(meta.clientInfo).toBe("CookVerse Client");
      expect(meta.ipAddress).toBeNull();
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 3. REGISTRATION NOTIFICATION INTEGRATION
  // ─────────────────────────────────────────────────────────────
  describe("Registration Flow Email Triggers", () => {
    it("1. successful registration triggers one administrator notification", async () => {
      const triggerSpy = vi.spyOn(EmailService, "triggerRegistrationNotification");

      User.findOne = vi.fn().mockResolvedValue(null);
      User.create = vi.fn().mockResolvedValue({
        _id: "660c1f2e9d2f4b001a112255",
        name: "New Chef",
        email: "newchef@example.com",
        role: "user",
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a112255",
          name: "New Chef",
          email: "newchef@example.com",
          role: "user",
        }),
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "New Chef",
        email: "newchef@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(201);
      expect(triggerSpy).toHaveBeenCalledTimes(1);
      expect(triggerSpy).toHaveBeenCalledWith(
        expect.objectContaining({ email: "newchef@example.com" }),
        expect.anything()
      );
    });

    it("2. duplicate registration does NOT trigger notification", async () => {
      const triggerSpy = vi.spyOn(EmailService, "triggerRegistrationNotification");

      User.findOne = vi.fn().mockResolvedValue({
        _id: "660c1f2e9d2f4b001a112255",
        email: "existing@example.com",
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Existing Chef",
        email: "existing@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(409);
      expect(triggerSpy).not.toHaveBeenCalled();
    });

    it("3. invalid registration validation failure does NOT trigger notification", async () => {
      const triggerSpy = vi.spyOn(EmailService, "triggerRegistrationNotification");

      const res = await request(app).post("/api/auth/register").send({
        name: "", // Invalid empty name
        email: "invalid-email",
        password: "short",
      });

      expect(res.status).toBe(400);
      expect(triggerSpy).not.toHaveBeenCalled();
    });

    it("4. database failure does NOT trigger notification", async () => {
      const triggerSpy = vi.spyOn(EmailService, "triggerRegistrationNotification");

      User.findOne = vi.fn().mockResolvedValue(null);
      User.create = vi.fn().mockRejectedValue(new Error("Mongo connection timeout"));

      const res = await request(app).post("/api/auth/register").send({
        name: "Valid Name",
        email: "valid@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(500);
      expect(triggerSpy).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 4. LOGIN NOTIFICATION INTEGRATION
  // ─────────────────────────────────────────────────────────────
  describe("Login Flow Email Triggers", () => {
    it("1. successful login triggers one administrator notification", async () => {
      const triggerSpy = vi.spyOn(EmailService, "triggerLoginNotification");

      const mockUser = {
        _id: "660c1f2e9d2f4b001a112266",
        name: "LoggedIn User",
        email: "user@example.com",
        role: "user",
        comparePassword: vi.fn().mockResolvedValue(true),
        toSafeObject: () => ({
          id: "660c1f2e9d2f4b001a112266",
          name: "LoggedIn User",
          email: "user@example.com",
          role: "user",
        }),
      };

      User.findOne = vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "user@example.com",
        password: "CorrectPassword123!",
      });

      expect(res.status).toBe(200);
      expect(triggerSpy).toHaveBeenCalledTimes(1);
      expect(triggerSpy).toHaveBeenCalledWith(
        expect.objectContaining({ email: "user@example.com" }),
        expect.anything()
      );
    });

    it("2. incorrect password does NOT trigger notification", async () => {
      const triggerSpy = vi.spyOn(EmailService, "triggerLoginNotification");

      const mockUser = {
        _id: "660c1f2e9d2f4b001a112266",
        email: "user@example.com",
        comparePassword: vi.fn().mockResolvedValue(false), // Password mismatch
      };

      User.findOne = vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "user@example.com",
        password: "WrongPassword!",
      });

      expect(res.status).toBe(401);
      expect(triggerSpy).not.toHaveBeenCalled();
    });

    it("3. non-existent user does NOT trigger notification", async () => {
      const triggerSpy = vi.spyOn(EmailService, "triggerLoginNotification");

      User.findOne = vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue(null),
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "ghost@example.com",
        password: "AnyPassword123!",
      });

      expect(res.status).toBe(401);
      expect(triggerSpy).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 5. SERVICE CONFIGURATION & RESILIENCE
  // ─────────────────────────────────────────────────────────────
  describe("EmailService Configuration & Resilience", () => {
    it("should retrieve admin recipient from ADMIN_NOTIFICATION_EMAIL", () => {
      const original = process.env.ADMIN_NOTIFICATION_EMAIL;
      process.env.ADMIN_NOTIFICATION_EMAIL = "custom-admin@cookverse.com";

      expect(EmailService.getAdminRecipient()).toBe("custom-admin@cookverse.com");

      if (original) process.env.ADMIN_NOTIFICATION_EMAIL = original;
    });

    it("should retrieve sender from RESEND_FROM_EMAIL", () => {
      const original = process.env.RESEND_FROM_EMAIL;
      process.env.RESEND_FROM_EMAIL = "CookVerse Alerts <notifications@cookverse.com>";

      expect(EmailService.getSender()).toBe("CookVerse Alerts <notifications@cookverse.com>");

      if (original) process.env.RESEND_FROM_EMAIL = original;
    });

    it("should handle missing Resend API key safely without throwing", async () => {
      const originalKey = process.env.RESEND_API;
      delete process.env.RESEND_API;
      delete process.env.RESEND_API_KEY;

      const result = await EmailService.sendUserNotification({
        eventType: "registration",
        user: { name: "Test" },
      });

      expect(result.success).toBe(false);
      expect(result.reason).toBe("missing_api_key");

      if (originalKey) process.env.RESEND_API = originalKey;
    });
  });
});
