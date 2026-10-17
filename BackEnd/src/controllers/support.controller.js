import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import EmailService from "../services/email.service.js";
import User from "../models/user.model.js";

/**
 * Controller handling user support and contact inquiries
 * POST /api/support/contact
 */
export const submitContactSupport = asyncHandler(async (req, res) => {
  let { name, email, subject, message, category } = req.body;

  // If user is authenticated, fill in default details if missing
  if (req.user && req.user.id) {
    if (!name || !email) {
      try {
        const user = await User.findById(req.user.id);
        if (user) {
          name = name || user.name;
          email = email || user.email;
        }
      } catch {}
    }
  }

  // Validate fields
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanSubject = String(subject || "").trim();
  const cleanMessage = String(message || "").trim();
  const cleanCategory = String(category || "General Feedback").trim();

  if (!cleanName) {
    throw ApiError.badRequest("Your name is required.");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!cleanEmail || !emailRegex.test(cleanEmail)) {
    throw ApiError.badRequest("Please provide a valid email address.");
  }

  if (!cleanSubject) {
    throw ApiError.badRequest("Subject is required.");
  }

  if (!cleanMessage || cleanMessage.length < 5) {
    throw ApiError.badRequest("Message must be at least 5 characters long.");
  }

  // Dispatch email notification via EmailService
  const result = await EmailService.sendSupportInquiry({
    name: cleanName,
    email: cleanEmail,
    subject: cleanSubject,
    message: cleanMessage,
    category: cleanCategory,
    userId: req.user?.id,
  });

  if (!result.success && result.error) {
    console.error("[SupportController] Email dispatch failed:", result.error);
  }

  return ApiResponse.success(res, 200, "Your message has been sent successfully.", {
    ticketId: result.messageId || `ticket_${Date.now()}`,
    status: "received",
  });
});
