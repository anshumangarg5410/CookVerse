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

export default validate;
