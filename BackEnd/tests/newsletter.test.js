import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Subscriber from "../src/models/subscriber.model.js";
import { BrevoEmailService } from "../src/services/brevo.service.js";
import { renderNewsletterConfirmationEmail } from "../src/utils/newsletterTemplateRenderer.js";

// Mock Subscriber model
vi.mock("../src/models/subscriber.model.js");

describe("CookVerse Newsletter Subscription Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  // ─────────────────────────────────────────────────────────────
  // 1. TEMPLATE RENDERING
  // ─────────────────────────────────────────────────────────────
  describe("Newsletter Confirmation Template Renderer", () => {
    it("1. should render confirmation email replacing placeholders", () => {
      const { subject, html, text } = renderNewsletterConfirmationEmail({
        name: "Chef Gordon",
        websiteUrl: "https://cookverse.com",
      });

      expect(subject).toBe("You're on the CookVerse list! 🍳");
      expect(html).toContain("Hi Chef Gordon,");
      expect(html).toContain("https://cookverse.com");
      expect(html).toContain("One small note:");
      expect(html).not.toMatch(/\{\{[a-zA-Z0-9_]+\}\}/);

      expect(text).toContain("Chef Gordon");
      expect(text).toContain("https://cookverse.com");
    });

    it("2. should default subscriberName to 'there' when not provided", () => {
      const { html, text } = renderNewsletterConfirmationEmail({});

      expect(html).toContain("Hi there,");
      expect(text).toContain("Hi there,");
    });

    it("3. should escape HTML in subscriberName to prevent injection", () => {
      const { html } = renderNewsletterConfirmationEmail({
        name: '<script>alert("xss")</script>',
      });

      expect(html).not.toContain("<script>");
      expect(html).toContain("&lt;script&gt;");
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 2. SUBSCRIPTION API ENDPOINT
  // ─────────────────────────────────────────────────────────────
  describe("POST /api/newsletter/subscribe", () => {
    it("1. should subscribe a new valid email successfully", async () => {
      // Mock subscriber does not exist yet
      Subscriber.findOne = vi.fn().mockResolvedValue(null);
      Subscriber.findOneAndUpdate = vi.fn().mockResolvedValue({
        email: "foodlover@example.com",
        status: "subscribed",
      });

      // Mock Brevo service methods
      vi.spyOn(BrevoEmailService, "subscribeToNewsletter").mockResolvedValue({
        success: true,
        status: 201,
        alreadySubscribed: false,
        message: "You're on the list! 🎉",
      });

      const res = await request(app)
        .post("/api/newsletter/subscribe")
        .send({ email: "foodlover@example.com" });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("You're on the list! 🎉");
    });

    it("2. should reject missing or invalid email addresses", async () => {
      const res1 = await request(app)
        .post("/api/newsletter/subscribe")
        .send({});

      expect(res1.status).toBe(400);
      expect(res1.body.message).toBe("Please enter a valid email address.");

      const res2 = await request(app)
        .post("/api/newsletter/subscribe")
        .send({ email: "invalid-email-address" });

      expect(res2.status).toBe(400);
      expect(res2.body.message).toBe("Please enter a valid email address.");
    });

    it("3. should gracefully handle existing subscriptions without sending duplicates", async () => {
      vi.spyOn(BrevoEmailService, "subscribeToNewsletter").mockResolvedValue({
        success: true,
        status: 200,
        alreadySubscribed: true,
        message: "You're already subscribed to CookVerse!",
      });

      const res = await request(app)
        .post("/api/newsletter/subscribe")
        .send({ email: "already_subscribed@example.com" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("You're already subscribed to CookVerse!");
      expect(res.body.data.alreadySubscribed).toBe(true);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 3. BREVO NEWSLETTER INTEGRATION LOGIC
  // ─────────────────────────────────────────────────────────────
  describe("BrevoEmailService Newsletter Methods", () => {
    it("should retrieve configured newsletter list ID", () => {
      expect(BrevoEmailService.getNewsletterListId()).toBe(5);
    });

    it("should handle missing Brevo API key during subscription", async () => {
      const origKey = process.env.BREVO_API;
      const origAltKey = process.env.BREAVO_API;
      delete process.env.BREVO_API;
      delete process.env.BREAVO_API;
      delete process.env.BREVO_API_KEY;

      Subscriber.findOne = vi.fn().mockResolvedValue(null);

      const res = await BrevoEmailService.subscribeToNewsletter({
        email: "test_unconfigured@example.com",
      });

      expect(res.success).toBe(false);
      expect(res.status).toBe(500);

      if (origKey) process.env.BREVO_API = origKey;
      if (origAltKey) process.env.BREAVO_API = origAltKey;
    });
  });
});
