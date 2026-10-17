import rateLimit from "express-rate-limit";
import ApiError from "../utils/ApiError.js";

/**
 * Rate limiter for sensitive authentication endpoints (Login & Register)
 * Limits excessive requests from the same IP to prevent brute-force attacks
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Max 20 requests per window per IP
  standardHeaders: true, // Return standard RateLimit headers
  legacyHeaders: false, // Disable X-RateLimit headers
  handler: (_req, _res, next) => {
    next(
      ApiError.tooManyRequests(
        "Too many authentication attempts from this IP. Please try again after 15 minutes."
      )
    );
  },
  skip: () => process.env.NODE_ENV === "test", // Skip rate limiting during automated test suite
});

export const newsletterRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Max 10 subscription attempts per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      ApiError.tooManyRequests(
        "Too many newsletter subscription requests from this IP. Please try again later."
      )
    );
  },
  skip: () => process.env.NODE_ENV === "test",
});

export const supportRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Max 10 support submissions per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      ApiError.tooManyRequests(
        "Too many support requests submitted from this IP. Please try again after 15 minutes."
      )
    );
  },
  skip: () => process.env.NODE_ENV === "test",
});

export default authRateLimiter;
