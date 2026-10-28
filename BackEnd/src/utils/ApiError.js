/**
 * Custom Operational Error Class for CookVerse Backend
 */
export class ApiError extends Error {
  constructor(statusCode, message = "Something went wrong", errors = [], stack = "") {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.errors = errors;
    this.success = false;
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  static badRequest(message = "Bad request", errors = []) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = "Authentication required", errors = []) {
    return new ApiError(401, message, errors);
  }

  static forbidden(message = "Access forbidden", errors = []) {
    return new ApiError(403, message, errors);
  }

  static notFound(message = "Resource not found", errors = []) {
    return new ApiError(404, message, errors);
  }

  static conflict(message = "Resource conflict", errors = []) {
    return new ApiError(409, message, errors);
  }

  static tooManyRequests(message = "Too many requests, please try again later", errors = []) {
    return new ApiError(429, message, errors);
  }

  static internal(message = "Internal server error", errors = []) {
    return new ApiError(500, message, errors);
  }

  static serviceUnavailable(message = "Service unavailable, please try again later", errors = []) {
    return new ApiError(503, message, errors);
  }
}

export default ApiError;
