import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { escapeHtml } from "./emailTemplateRenderer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedNewsletterTemplate = null;

function getNewsletterTemplateContent() {
  if (cachedNewsletterTemplate) return cachedNewsletterTemplate;

  const templatePath = path.resolve(__dirname, "../templates/newsletterConfirmation.html");
  if (fs.existsSync(templatePath)) {
    cachedNewsletterTemplate = fs.readFileSync(templatePath, "utf-8");
    return cachedNewsletterTemplate;
  }

  throw new Error(`Newsletter confirmation template not found at: ${templatePath}`);
}

/**
 * Render the newsletter confirmation email HTML and plain-text fallback
 *
 * @param {Object} options
 * @param {string} [options.name]
 * @param {string} [options.websiteUrl]
 * @returns {{ subject: string, html: string, text: string }}
 */
export function renderNewsletterConfirmationEmail({ name, websiteUrl }) {
  const origin = (
    websiteUrl ||
    process.env.FRONTEND_URL ||
    process.env.CLIENT_URL ||
    "http://localhost:5173"
  ).replace(/\/+$/, "");

  const subscriberName = name && name.trim() ? name.trim() : "there";
  const rawTemplate = getNewsletterTemplateContent();

  const renderedHtml = rawTemplate
    .replace(/\{\{subscriberName\}\}/g, escapeHtml(subscriberName))
    .replace(/\{\{websiteUrl\}\}/g, escapeHtml(origin));

  const subject = "You're on the CookVerse list! 🍳";

  const plainText = `
Welcome to the CookVerse Community!
AI THAT COOKS SMILES

Hi ${subscriberName},

Thanks for subscribing to CookVerse!
Your email address has been added to our subscriber list.

WHAT'S NEXT?
We're working on bringing you delicious recipe inspiration, practical cooking tips, and exciting CookVerse updates.

One small note: Our regular newsletter isn't available just yet, so you won't receive recurring updates for now.

Explore CookVerse: ${origin}

Good Food. Brighter You!
CookVerse | The AI-Powered Cooking Companion
You received this email because you subscribed to CookVerse updates.
`.trim();

  return {
    subject,
    html: renderedHtml,
    text: plainText,
  };
}
