import { BrevoClient } from "@getbrevo/brevo";
import { renderWelcomeEmail } from "../utils/welcomeTemplateRenderer.js";
import { renderNewsletterConfirmationEmail } from "../utils/newsletterTemplateRenderer.js";
import Subscriber from "../models/subscriber.model.js";

let brevoClient = null;

// In-memory deduplication cache to prevent rapid double-sends
const recentWelcomeEvents = new Map();
const recentNewsletterEvents = new Map();

function isDuplicateWelcome(userId, windowMs = 10000) {
  if (!userId) return false;
  const key = String(userId);
  const now = Date.now();
  const lastSent = recentWelcomeEvents.get(key);

  if (lastSent && now - lastSent < windowMs) {
    return true;
  }

  recentWelcomeEvents.set(key, now);

  if (recentWelcomeEvents.size > 500) {
    for (const [k, time] of recentWelcomeEvents.entries()) {
      if (now - time > 60000) recentWelcomeEvents.delete(k);
    }
  }

  return false;
}

function isDuplicateNewsletter(email, windowMs = 5000) {
  if (!email) return false;
  const key = String(email).toLowerCase();
  const now = Date.now();
  const lastSent = recentNewsletterEvents.get(key);

  if (lastSent && now - lastSent < windowMs) {
    return true;
  }

  recentNewsletterEvents.set(key, now);

  if (recentNewsletterEvents.size > 500) {
    for (const [k, time] of recentNewsletterEvents.entries()) {
      if (now - time > 60000) recentNewsletterEvents.delete(k);
    }
  }

  return false;
}

/**
 * Brevo Email Service for User-Facing Transactional & Newsletter Emails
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
   * Get configured Brevo newsletter list ID
   */
  static getNewsletterListId() {
    const listId = process.env.BREVO_NEWSLETTER_LIST_ID || "5";
    const parsed = parseInt(listId, 10);
    return isNaN(parsed) ? 5 : parsed;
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
      console.error("[BrevoEmailService] Delivery error:", error.message || error);
      return {
        success: false,
        error: error.message || "Failed to deliver welcome email",
      };
    }
  }

  /**
   * Non-blocking welcome email trigger for registration flow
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

  /**
   * Send Newsletter Confirmation Email
   *
   * @param {Object} options
   * @param {string} options.email
   * @param {string} [options.name]
   * @returns {Promise<{ success: boolean, messageId?: string, error?: string }>}
   */
  static async sendNewsletterConfirmationEmail({ email, name }) {
    if (!email) {
      return { success: false, error: "Missing recipient email" };
    }

    const client = this.getClient();
    if (!client) {
      console.warn("[BrevoEmailService] Brevo API key not configured; skipping confirmation email.");
      return { success: false, error: "Brevo API key not configured" };
    }

    try {
      const sender = {
        name: this.getSenderName(),
        email: this.getSenderEmail(),
      };

      const recipient = {
        email: email.trim(),
        name: name ? name.trim() : undefined,
      };

      const { subject, html, text } = renderNewsletterConfirmationEmail({ name });

      const response = await client.transactionalEmails.sendTransacEmail({
        sender,
        to: [recipient],
        subject,
        htmlContent: html,
        textContent: text,
      });

      const messageId = response?.messageId;
      console.log(`[BrevoEmailService] Newsletter confirmation email sent to ${recipient.email} (ID: ${messageId || "ok"})`);

      return {
        success: true,
        messageId,
      };
    } catch (error) {
      console.error("[BrevoEmailService] Newsletter confirmation error:", error.message || error);
      return {
        success: false,
        error: error.message || "Failed to send newsletter confirmation email",
      };
    }
  }

  /**
   * Subscribe an email address to the newsletter list and send confirmation email
   *
   * @param {Object} options
   * @param {string} options.email
   * @param {string} [options.name]
   * @returns {Promise<{ success: boolean, alreadySubscribed?: boolean, message: string, status: number }>}
   */
  static async subscribeToNewsletter({ email, name }) {
    if (!email || typeof email !== "string") {
      return {
        success: false,
        status: 400,
        message: "Please enter a valid email address.",
      };
    }

    const trimmed = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return {
        success: false,
        status: 400,
        message: "Please enter a valid email address.",
      };
    }

    // 1. Check if already subscribed in MongoDB
    try {
      const existing = await Subscriber.findOne({ email: trimmed });
      if (existing && existing.status === "subscribed") {
        return {
          success: true,
          status: 200,
          alreadySubscribed: true,
          message: "You're already subscribed to CookVerse!",
        };
      }
    } catch (dbErr) {
      console.warn("[BrevoEmailService] Subscriber DB lookup warning:", dbErr.message);
    }

    // Prevent rapid duplicate clicks
    if (isDuplicateNewsletter(trimmed)) {
      return {
        success: true,
        status: 200,
        alreadySubscribed: true,
        message: "You're already subscribed to CookVerse!",
      };
    }

    const client = this.getClient();
    if (!client) {
      return {
        success: false,
        status: 500,
        message: "We couldn't complete your subscription right now. Please try again.",
      };
    }

    let brevoContactId = null;

    // 2. Add subscriber to Brevo Newsletter list
    try {
      const listId = this.getNewsletterListId();
      const contactRes = await client.contacts.createContact({
        email: trimmed,
        listIds: listId ? [listId] : undefined,
        updateEnabled: true,
      });

      brevoContactId = contactRes?.id || null;
      console.log(`[BrevoEmailService] Contact added to Brevo list ${listId}: ${trimmed} (Contact ID: ${brevoContactId})`);
    } catch (contactError) {
      console.error("[BrevoEmailService] Brevo contact creation error:", contactError.message);
      // If error indicates duplicate or already existing contact, we still proceed to record and confirm
    }

    // 3. Persist subscriber in MongoDB
    try {
      await Subscriber.findOneAndUpdate(
        { email: trimmed },
        {
          email: trimmed,
          status: "subscribed",
          brevoContactId: brevoContactId || undefined,
          subscribedAt: new Date(),
          source: "footer",
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );
    } catch (dbSaveErr) {
      console.warn("[BrevoEmailService] Subscriber DB save warning:", dbSaveErr.message);
    }

    // 4. Send Confirmation Email via Brevo
    try {
      await this.sendNewsletterConfirmationEmail({
        email: trimmed,
        name,
      });
    } catch (emailErr) {
      console.error("[BrevoEmailService] Confirmation email trigger error:", emailErr.message);
    }

    return {
      success: true,
      status: 201,
      alreadySubscribed: false,
      message: "You're on the list! 🎉",
    };
  }
}

export default BrevoEmailService;
