import ApiError from "../utils/ApiError.js";

/**
 * Middleware factory to validate request body using a Zod schema
 */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const issues = result.error.issues || result.error.errors || [];
    const formattedErrors = issues.map((err) => ({
      field: Array.isArray(err.path) ? err.path.join(".") : String(err.path || "body"),
      message: err.message,
    }));
    const firstErrorMessage = formattedErrors[0]?.message || "Validation failed";
    return next(new ApiError(400, firstErrorMessage, formattedErrors));
  }

  req.body = result.data;
  next();
};

/**
 * Middleware factory to validate request params using a Zod schema
 */
export const validateParams = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.params);

  if (!result.success) {
    const issues = result.error.issues || result.error.errors || [];
    const formattedErrors = issues.map((err) => ({
      field: Array.isArray(err.path) ? err.path.join(".") : String(err.path || "params"),
      message: err.message,
    }));
    const firstErrorMessage = formattedErrors[0]?.message || "Invalid route parameters";
    return next(new ApiError(400, firstErrorMessage, formattedErrors));
  }

  req.params = result.data;
  next();
};

/**
 * Middleware factory to validate request query parameters using a Zod schema
 */
export const validateQuery = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    const issues = result.error.issues || result.error.errors || [];
    const formattedErrors = issues.map((err) => ({
      field: Array.isArray(err.path) ? err.path.join(".") : String(err.path || "query"),
      message: err.message,
    }));
    const firstErrorMessage = formattedErrors[0]?.message || "Invalid query parameters";
    return next(new ApiError(400, firstErrorMessage, formattedErrors));
  }

  try {
    req.query = result.data;
  } catch {
    if (req.query && typeof req.query === "object") {
      Object.assign(req.query, result.data);
    }
  }
  next();
};

export default validate;
