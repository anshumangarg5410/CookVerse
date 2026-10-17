import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import EmailService from "../src/services/email.service.js";

describe("CookVerse Contact Support API Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  describe("POST /api/support/contact", () => {
    it("1. should submit valid support inquiry successfully", async () => {
      vi.spyOn(EmailService, "sendSupportInquiry").mockResolvedValue({
        success: true,
        messageId: "mock_resend_ticket_999",
      });

      const res = await request(app)
        .post("/api/support/contact")
        .send({
          name: "Chef Anshuman",
          email: "anshuman@example.com",
          subject: "Recipe Inquiry",
          category: "Recipe Assistance",
          message: "Can we get more high-protein paneer recipes?",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Your message has been sent successfully.");
      expect(res.body.data.ticketId).toBe("mock_resend_ticket_999");
    });

    it("2. should reject missing required fields", async () => {
      const res = await request(app)
        .post("/api/support/contact")
        .send({
          name: "",
          email: "",
          subject: "",
          message: "",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("3. should reject invalid email format", async () => {
      const res = await request(app)
        .post("/api/support/contact")
        .send({
          name: "Test User",
          email: "not-an-email",
          subject: "Help needed",
          message: "Please help me reset my account.",
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Please provide a valid email address.");
    });
  });
});
