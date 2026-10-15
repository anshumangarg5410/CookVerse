import ApiError from "../utils/ApiError.js";

/**
 * 404 Not Found Middleware
 */
export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Centralized Error Handling Middleware
 */
export const errorHandler = (err, req, res, _next) => {
  let error = err;

  // Handle Mongoose Validation Error
  if (err.name === "ValidationError") {
    const formattedErrors = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message,
    }));
    error = new ApiError(400, "Validation failed", formattedErrors);
  }

  // Handle Mongoose Duplicate Key Error (e.g. unique email)
  else if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    error = new ApiError(409, `An account with this ${field} already exists.`);
  }

  // Handle Invalid ObjectId
  else if (err.name === "CastError") {
    error = new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  // Handle Malformed JSON Body
  else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    error = new ApiError(400, "Malformed JSON request body");
  }

  // Handle JWT Errors
  else if (err.name === "JsonWebTokenError") {
    error = new ApiError(401, "Invalid authentication token.");
  } else if (err.name === "TokenExpiredError") {
    error = new ApiError(401, "Authentication token has expired.");
  }

  // Fallback to standard ApiError if not already an instance
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal server error";
    error = new ApiError(statusCode, message, [], err.stack);
  }

  const isTest = process.env.NODE_ENV === "test";
  const isProduction = process.env.NODE_ENV === "production";

  // Log server errors (5xx) for diagnostic visibility
  if (error.statusCode >= 500 && !isTest) {
    console.error(`[Server Error] ${req.method} ${req.originalUrl}:`, err);
  }

  const responsePayload = {
    success: false,
    message: error.message,
    ...(error.errors && error.errors.length > 0 ? { errors: error.errors } : {}),
    ...(!isProduction && !isTest ? { stack: error.stack } : {}),
  };

  return res.status(error.statusCode).json(responsePayload);
};

export default errorHandler;
