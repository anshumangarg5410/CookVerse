import { Resend } from "resend";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import {
  renderUserNotificationEmail,
  parseClientMetadata,
} from "../utils/emailTemplateRenderer.js";

let resendClient = null;

// In-memory deduplication cache to prevent rapid double-sends (e.g. retried requests within 5 seconds)
const recentEvents = new Map();

/**
 * Check if the event is a duplicate within the deduplication window
 */
function isDuplicateEvent(userId, eventType, windowMs = 5000) {
  if (!userId) return false;
  const key = `${userId}:${eventType}`;
  const now = Date.now();
  const lastSent = recentEvents.get(key);

  if (lastSent && now - lastSent < windowMs) {
    return true;
  }

  recentEvents.set(key, now);

  // Periodic memory cleanup
  if (recentEvents.size > 500) {
    for (const [k, time] of recentEvents.entries()) {
      if (now - time > 60000) recentEvents.delete(k);
    }
  }

  return false;
}

/**
 * Email Service providing automated administrator notifications via Resend
 */
export class EmailService {
  /**
   * Get or initialize the Resend client singleton
   */
  static getClient() {
    if (resendClient) return resendClient;

    const apiKey = process.env.RESEND_API || process.env.RESEND_API_KEY;
    if (!apiKey) {
      return null;
    }

    try {
      resendClient = new Resend(apiKey);
      return resendClient;
    } catch (err) {
      console.error("[EmailService] Failed to initialize Resend client:", err.message);
      return null;
    }
  }

  /**
   * Get the configured administrator notification recipient
   */
  static getAdminRecipient() {
    return process.env.ADMIN_NOTIFICATION_EMAIL || "anshumangarg5410@gmail.com";
  }

  /**
   * Get the configured verified sender
   */
  static getSender() {
    return process.env.RESEND_FROM_EMAIL || "CookVerse <onboarding@resend.dev>";
  }

  /**
   * Safely retrieve platform statistics from MongoDB
   */
  static async getPlatformStats() {
    // If MongoDB is not connected, fail-safe to N/A without buffering queries
    if (!mongoose.connection || mongoose.connection.readyState !== 1) {
      return {
        totalUsers: "N/A",
        newUsersThisWeek: "N/A",
        eventCountToday: "N/A",
      };
    }

    try {
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const [totalUsers, newUsersThisWeek, eventCountToday] = await Promise.all([
        User.countDocuments().maxTimeMS(2000).exec().catch(() => "N/A"),
        User.countDocuments({ createdAt: { $gte: oneWeekAgo } }).maxTimeMS(2000).exec().catch(() => "N/A"),
        User.countDocuments({ updatedAt: { $gte: startOfToday } }).maxTimeMS(2000).exec().catch(() => "N/A"),
      ]);

      return {
        totalUsers,
        newUsersThisWeek,
        eventCountToday,
      };
    } catch (_err) {
      return {
        totalUsers: "N/A",
        newUsersThisWeek: "N/A",
        eventCountToday: "N/A",
      };
    }
  }

  /**
   * Core notification dispatcher
   *
   * @param {Object} params
   * @param {'registration'|'login'} params.eventType
   * @param {Object} params.user
   * @param {Object} [params.clientMetadata]
   * @param {Date} [params.eventTimestamp]
   */
  static async sendUserNotification({
    eventType,
    user,
    clientMetadata = {},
    eventTimestamp = new Date(),
  }) {
    const client = this.getClient();
    if (!client) {
      console.warn("[EmailService] Resend API key is not configured; skipping email dispatch.");
      return { success: false, reason: "missing_api_key" };
    }

    const adminEmail = this.getAdminRecipient();
    if (!adminEmail) {
      console.warn("[EmailService] ADMIN_NOTIFICATION_EMAIL is not configured; skipping email dispatch.");
      return { success: false, reason: "missing_admin_email" };
    }

    const userId = user?.id || user?._id?.toString();
    if (isDuplicateEvent(userId, eventType)) {
      console.log(`[EmailService] Deduplicating ${eventType} notification for user ${userId || "unknown"}`);
      return { success: true, deduplicated: true };
    }

    try {
      const stats = await this.getPlatformStats();

      const { subject, html, text } = renderUserNotificationEmail({
        eventType,
        user,
        clientMetadata,
        eventTimestamp,
        stats,
      });

      const sender = this.getSender();

      const result = await client.emails.send({
        from: sender,
        to: adminEmail,
        subject,
        html,
        text,
      });

      if (result.error) {
        console.error("[EmailService] Resend delivery error:", result.error.message || result.error);
        return { success: false, error: result.error.message };
      }

      console.log(`[EmailService] Notification successfully sent for ${eventType} (ID: ${result.data?.id})`);
      return { success: true, messageId: result.data?.id };
    } catch (error) {
      // Catch all errors without exposing secrets or credentials
      console.error("[EmailService] Error dispatching notification:", error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Non-blocking registration notification trigger
   */
  static triggerRegistrationNotification(user, req) {
    if (!user) return;
    const clientMetadata = parseClientMetadata(req);
    const eventTimestamp = new Date();

    setImmediate(async () => {
      try {
        await EmailService.sendUserNotification({
          eventType: "registration",
          user,
          clientMetadata,
          eventTimestamp,
        });
      } catch (err) {
        console.error("[EmailService] Background registration notification error:", err.message);
      }
    });
  }

  /**
   * Non-blocking login notification trigger
   */
  static triggerLoginNotification(user, req) {
    if (!user) return;
    const clientMetadata = parseClientMetadata(req);
    const eventTimestamp = new Date();

    setImmediate(async () => {
      try {
        await EmailService.sendUserNotification({
          eventType: "login",
          user,
          clientMetadata,
          eventTimestamp,
        });
      } catch (err) {
        console.error("[EmailService] Background login notification error:", err.message);
      }
    });
  }
}

export default EmailService;
