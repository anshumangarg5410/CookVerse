import { BrevoClient } from "@getbrevo/brevo";
import { renderWelcomeEmail } from "../utils/welcomeTemplateRenderer.js";

let brevoClient = null;

// In-memory deduplication cache to prevent rapid double-sends
const recentWelcomeEvents = new Map();

function isDuplicateWelcome(userId, windowMs = 10000) {
  if (!userId) return false;
  const key = String(userId);
  const now = Date.now();
  const lastSent = recentWelcomeEvents.get(key);

  if (lastSent && now - lastSent < windowMs) {
    return true;
  }

  recentWelcomeEvents.set(key, now);

  // Periodic memory cleanup
  if (recentWelcomeEvents.size > 500) {
    for (const [k, time] of recentWelcomeEvents.entries()) {
      if (now - time > 60000) recentWelcomeEvents.delete(k);
    }
  }

  return false;
}

/**
 * Brevo Email Service for User-Facing Transactional Emails (e.g. Welcome Emails)
 */
export class BrevoEmailService {
  /**
   * Get or initialize the Brevo SDK client
   */
  static getClient() {
    if (brevoClient) return brevoClient;

    const apiKey =
      process.env.BREVO_API ||
      process.env.BREAVO_API ||
      process.env.BREVO_API_KEY;

    if (!apiKey) {
      return null;
    }

    try {
      brevoClient = new BrevoClient({ apiKey });
      return brevoClient;
    } catch (err) {
      console.error("[BrevoEmailService] Failed to initialize Brevo client:", err.message);
      return null;
    }
  }

  /**
   * Get configured sender name
   */
  static getSenderName() {
    return process.env.BREVO_FROM_NAME || "CookVerse_Official";
  }

  /**
   * Get configured sender email
   */
  static getSenderEmail() {
    return process.env.BREVO_FROM_EMAIL || "cookverse5410@gmail.com";
  }

  /**
   * Send Welcome Email to a newly registered user
   *
   * @param {Object} user - User document or safe user object
   * @returns {Promise<{ success: boolean, messageId?: string, reason?: string, error?: string }>}
   */
  static async sendWelcomeEmail(user) {
    if (!user || !user.email) {
      console.warn("[BrevoEmailService] Missing user or email address; skipping welcome email.");
      return { success: false, reason: "missing_recipient" };
    }

    const userId = user.id || user._id ? String(user.id || user._id) : null;
    if (userId && isDuplicateWelcome(userId)) {
      console.log(`[BrevoEmailService] Deduplicating welcome email for user ${userId}`);
      return { success: true, deduplicated: true };
    }

    const client = this.getClient();
    if (!client) {
      console.warn("[BrevoEmailService] Brevo API key is not configured; skipping email dispatch.");
      return { success: false, reason: "missing_api_key" };
    }

    try {
      const sender = {
        name: this.getSenderName(),
        email: this.getSenderEmail(),
      };

      const recipient = {
        email: user.email.trim(),
        name: user.name ? user.name.trim() : undefined,
      };

      const { subject, html, text } = renderWelcomeEmail({ user });

      const response = await client.transactionalEmails.sendTransacEmail({
        sender,
        to: [recipient],
        subject,
        htmlContent: html,
        textContent: text,
      });

      const messageId = response?.messageId;
      console.log(`[BrevoEmailService] Welcome email sent to ${recipient.email} (ID: ${messageId || "ok"})`);

      return {
        success: true,
        messageId,
      };
    } catch (error) {
      // Safe logging without exposing secrets
      console.error("[BrevoEmailService] Delivery error:", error.message || error);
      return {
        success: false,
        error: error.message || "Failed to deliver welcome email",
      };
    }
  }

  /**
   * Non-blocking welcome email trigger for registration flow
   *
   * @param {Object} user - The created user document
   */
  static triggerWelcomeEmail(user) {
    if (!user) return;

    setImmediate(async () => {
      try {
        await BrevoEmailService.sendWelcomeEmail(user);
      } catch (err) {
        console.error("[BrevoEmailService] Background welcome email error:", err.message);
      }
    });
  }
}

export default BrevoEmailService;
