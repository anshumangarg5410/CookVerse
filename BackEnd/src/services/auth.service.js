import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";

const getJwtSecret = () => process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET || "cookverse_default_dev_secret_key_99482";
const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || process.env.ACCESS_TOKEN_EXPIRY || "1d";
const isProduction = () => process.env.NODE_ENV === "production";

/**
 * Authentication Business Logic Service
 */
export class AuthService {
  /**
   * Generate signed JWT with strict algorithm
   */
  static generateToken(payload, expiresIn = getJwtExpiresIn()) {
    return jwt.sign(payload, getJwtSecret(), {
      expiresIn,
      algorithm: "HS256",
    });
  }

  /**
   * Verify JWT token
   */
  static verifyToken(token) {
    try {
      return jwt.verify(token, getJwtSecret(), {
        algorithms: ["HS256"],
      });
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        throw ApiError.unauthorized("Authentication token has expired. Please log in again.");
      }
      throw ApiError.unauthorized("Invalid authentication token.");
    }
  }

  /**
   * Calculate cookie options based on deployment environment
   */
  static getCookieOptions(rememberMe = false) {
    // 7 days if rememberMe, otherwise 1 day
    const maxAgeMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

    return {
      httpOnly: true, // Prevents JavaScript access (XSS mitigation)
      secure: isProduction(), // HTTPS only in production
      sameSite: isProduction() ? "none" : "lax", // Lax for local dev, None for cross-site prod
      maxAge: maxAgeMs,
      path: "/",
    };
  }

  /**
   * Register a new user
   */
  static async register({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw ApiError.conflict("An account with this email address already exists.");
    }

    try {
      // Create user (role always defaults to 'user' to prevent privilege escalation)
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: "user",
      });

      return user.toSafeObject();
    } catch (error) {
      // Handle MongoDB unique constraint race condition
      if (error.code === 11000) {
        throw ApiError.conflict("An account with this email address already exists.");
      }
      throw error;
    }
  }

  /**
   * Authenticate user and generate session token
   */
  static async login({ email, password, rememberMe = false }) {
    const normalizedEmail = email.trim().toLowerCase();

    // Fetch user and explicitly select password
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    // Generic error message to prevent account enumeration
    const invalidCredentialsMessage = "Invalid email or password.";

    if (!user) {
      throw ApiError.unauthorized(invalidCredentialsMessage);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized(invalidCredentialsMessage);
    }

    // Generate token
    const token = this.generateToken(
      {
        id: user._id.toString(),
        role: user.role,
      },
      rememberMe ? "7d" : getJwtExpiresIn()
    );

    const cookieOptions = this.getCookieOptions(rememberMe);

    return {
      user: user.toSafeObject(),
      token,
      cookieOptions,
    };
  }

  /**
   * Retrieve current user profile by ID
   */
  static async getCurrentUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.unauthorized("The authenticated user account no longer exists.");
    }
    return user.toSafeObject();
  }

  /**
   * Process forgot password request and generate secure reset token
   */
  static async forgotPassword(email) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // For security and privacy, always return the same generic message
    const genericResponse = {
      message: "If an account with this email exists, password reset instructions have been sent.",
    };

    if (!user) {
      return genericResponse;
    }

    // Generate reset token and expiration
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetUrl = `${clientUrl}/reset-password?token=${resetToken}`;

    console.log(`\n🔑 [PASSWORD RESET] Token generated for: ${user.email}`);
    console.log(`🔗 [PASSWORD RESET] Reset URL: ${resetUrl}\n`);

    return {
      ...genericResponse,
      // Provide token and URL in non-production for convenient testing
      ...(process.env.NODE_ENV !== "production" ? { resetToken, resetUrl } : {}),
    };
  }

  /**
   * Reset user password using token
   */
  static async resetPassword({ token, password }) {
    if (!token) {
      throw ApiError.badRequest("Password reset token is required.");
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token.trim())
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw ApiError.badRequest("Password reset token is invalid or has expired.");
    }

    // Update password (pre-save middleware will automatically hash it)
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return {
      message: "Password has been reset successfully. You can now log in with your new password.",
    };
  }
}

export default AuthService;
