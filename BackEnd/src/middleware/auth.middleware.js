import ApiError from "../utils/ApiError.js";
import AuthService from "../services/auth.service.js";

/**
 * Authentication Middleware
 * Validates JWT from HttpOnly cookie or Authorization Bearer header
 */
export const requireAuth = async (req, _res, next) => {
  try {
    let token = null;
    const cookieName = process.env.COOKIE_NAME || "cookverse_token";

    // 1. Check HttpOnly cookie first (recommended for web clients)
    if (req.cookies && req.cookies[cookieName]) {
      token = req.cookies[cookieName];
    }
    // 2. Fall back to Authorization Bearer header (for mobile / API clients)
    else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      throw ApiError.unauthorized("Authentication required. Please log in.");
    }

    // Verify token
    const decoded = AuthService.verifyToken(token);

    if (!decoded || !decoded.id) {
      throw ApiError.unauthorized("Invalid authentication payload.");
    }

    // Attach decoded identity to request
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional Authentication Middleware
 * Decodes user if token is provided, but allows unauthenticated requests
 */
export const optionalAuth = async (req, _res, next) => {
  try {
    let token = null;
    const cookieName = process.env.COOKIE_NAME || "cookverse_token";

    if (req.cookies && req.cookies[cookieName]) {
      token = req.cookies[cookieName];
    } else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      try {
        const decoded = AuthService.verifyToken(token);
        if (decoded && decoded.id) {
          req.user = {
            id: decoded.id,
            role: decoded.role,
          };
        }
      } catch {
        // Token invalid or expired - proceed as guest
        req.user = null;
      }
    } else {
      req.user = null;
    }

    next();
  } catch {
    req.user = null;
    next();
  }
};

/**
 * Role-Based Access Control Middleware
 * Validates that the authenticated user possesses one of the required roles
 */
export const requireRole = (...roles) => {
  return async (req, _res, next) => {
    try {
      if (!req.user || !req.user.id) {
        throw ApiError.unauthorized("Authentication required to perform this action.");
      }

      if (!roles.includes(req.user.role)) {
        throw ApiError.forbidden("Access denied: You do not have permission to access this resource.");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const requireAdmin = requireRole("admin");

export default requireAuth;
