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

/**
 * Rate limiter for expensive AI recipe generation endpoints
 */
export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Max 20 recipe generations per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      ApiError.tooManyRequests(
        "AI recipe generation limit reached for this session. Please wait a few minutes before generating more recipes."
      )
    );
  },
  skip: () => process.env.NODE_ENV === "test",
});

/**
 * Rate limiter for barcode lookup and food label OCR analysis
 */
export const scannerRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60, // Max 60 scanner requests per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      ApiError.tooManyRequests(
        "Too many food scanner requests from this IP. Please wait a few minutes before scanning again."
      )
    );
  },
  skip: () => process.env.NODE_ENV === "test",
});

/**
 * Global rate limiter across all public/general API routes to prevent brute-force and DoS
 */
export const globalApiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Max 300 requests per 15 mins per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      ApiError.tooManyRequests(
        "Too many requests from this IP address. Please slow down and try again shortly."
      )
    );
  },
  skip: (req) => {
    if (process.env.NODE_ENV === "test") return true;
    const path = req.path || "";
    return (
      path === "/health" ||
      path === "/api/health" ||
      path === "/ping" ||
      path === "/api/ping"
    );
  },
});

export default authRateLimiter;
