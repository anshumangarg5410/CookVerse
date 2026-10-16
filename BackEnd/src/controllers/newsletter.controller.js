import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import BrevoEmailService from "../services/brevo.service.js";

/**
 * Controller handling footer newsletter subscriptions
 * POST /api/newsletter/subscribe
 */
export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email, name } = req.body || {};

  if (!email || typeof email !== "string" || !email.trim()) {
    throw ApiError.badRequest("Please enter a valid email address.");
  }

  const result = await BrevoEmailService.subscribeToNewsletter({
    email,
    name,
  });

  if (!result.success) {
    if (result.status === 400) {
      throw ApiError.badRequest(result.message);
    }
    throw new ApiError(
      result.status || 500,
      result.message || "We couldn't complete your subscription right now. Please try again."
    );
  }

  return ApiResponse.success(res, result.status || 200, result.message, {
    alreadySubscribed: !!result.alreadySubscribed,
  });
});

export default {
  subscribeNewsletter,
};
