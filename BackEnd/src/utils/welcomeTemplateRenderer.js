import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { escapeHtml, formatEmailTimestamp } from "./emailTemplateRenderer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedWelcomeTemplate = null;

/**
 * Get configured public frontend base URL
 */
export function getFrontendBaseUrl() {
  const url = process.env.FRONTEND_URL || process.env.CLIENT_URL || "http://localhost:5173";
  return url.replace(/\/+$/, "");
}

/**
 * Get robot chef image URL
 */
export function getRobotChefImageUrl() {
  if (process.env.ROBOT_CHEF_IMAGE_URL) {
    return process.env.ROBOT_CHEF_IMAGE_URL;
  }
  // High-resolution reliable hosted 3D chef robot / culinary mascot asset
  return "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=480&q=80";
}

/**
 * Read the raw HTML template from disk or memory cache
 */
function getWelcomeTemplateContent() {
  if (cachedWelcomeTemplate) return cachedWelcomeTemplate;

  const templatePath = path.resolve(__dirname, "../templates/welcomeEmail.html");
  if (fs.existsSync(templatePath)) {
    cachedWelcomeTemplate = fs.readFileSync(templatePath, "utf-8");
    return cachedWelcomeTemplate;
  }

  throw new Error(`Welcome email template not found at: ${templatePath}`);
}

/**
 * Render the welcome email HTML and plain-text fallback
 *
 * @param {Object} options
 * @param {Object} options.user
 * @param {string} [options.frontendUrl]
 * @returns {{ subject: string, html: string, text: string }}
 */
export function renderWelcomeEmail({ user = {}, frontendUrl }) {
  const origin = (frontendUrl || getFrontendBaseUrl()).replace(/\/+$/, "");
  const name = user.name || "Foodie";
  const email = user.email || "Not available";
  const userId = user.id || user._id ? String(user.id || user._id) : "Not available";
  const createdAtFormatted = formatEmailTimestamp(user.createdAt || new Date());

  const dashboardUrl = `${origin}/dashboard`;
  const recipesUrl = `${origin}/recipes`;
  const recipeGeneratorUrl = `${origin}/recipes`;
  const mealPlannerUrl = `${origin}/meal-planner`;
  const helpCenterUrl = `${origin}/#faq`;
  const privacyPolicyUrl = `${origin}/#privacy`;
  const contactUrl = `${origin}/#contact`;
  const robotChefImageUrl = getRobotChefImageUrl();

  const rawTemplate = getWelcomeTemplateContent();

  const renderedHtml = rawTemplate
    .replace(/\{\{userName\}\}/g, escapeHtml(name))
    .replace(/\{\{userEmail\}\}/g, escapeHtml(email))
    .replace(/\{\{createdAt\}\}/g, escapeHtml(createdAtFormatted))
    .replace(/\{\{userId\}\}/g, escapeHtml(userId))
    .replace(/\{\{dashboardUrl\}\}/g, escapeHtml(dashboardUrl))
    .replace(/\{\{robotChefImageUrl\}\}/g, escapeHtml(robotChefImageUrl))
    .replace(/\{\{recipesUrl\}\}/g, escapeHtml(recipesUrl))
    .replace(/\{\{recipeGeneratorUrl\}\}/g, escapeHtml(recipeGeneratorUrl))
    .replace(/\{\{mealPlannerUrl\}\}/g, escapeHtml(mealPlannerUrl))
    .replace(/\{\{helpCenterUrl\}\}/g, escapeHtml(helpCenterUrl))
    .replace(/\{\{privacyPolicyUrl\}\}/g, escapeHtml(privacyPolicyUrl))
    .replace(/\{\{contactUrl\}\}/g, escapeHtml(contactUrl));

  const subject = "Welcome to CookVerse! Your food journey starts here 🍳";

  const plainText = `
Welcome to CookVerse!
AI THAT COOKS SMILES — Good Food. Brighter You!

Hi ${name},

Your account has been created successfully!
We're thrilled to have you join our community of food lovers, health enthusiasts, and curious cooks.

Start Exploring: ${dashboardUrl}

WHAT YOU CAN DO WITH COOKVERSE:
- AI Recipe Generator: Create amazing recipes with AI (${recipesUrl})
- Meal Planner: Plan your meals for a healthier you (${mealPlannerUrl})
- Food Scanner: Scan and analyze food items (${origin}/ingredient-scanner)
- Nutrition Insights: Track your health and nutrition (${origin}/nutrition)
- AI Diet Planner: Get personalized meal plans (${origin}/diet-planner)

YOUR ACCOUNT DETAILS:
- Name: ${name}
- Email: ${email}
- Account Created: ${createdAtFormatted}
- User ID: ${userId}

NEXT STEPS:
- Explore Recipes: ${recipesUrl}
- Generate a Recipe: ${recipeGeneratorUrl}
- Plan Your Meals: ${mealPlannerUrl}

Help Center: ${helpCenterUrl}
Privacy Policy: ${privacyPolicyUrl}
Contact Us: ${contactUrl}

Thank you for joining CookVerse. We're excited to be part of your food journey!
`.trim();

  return {
    subject,
    html: renderedHtml,
    text: plainText,
  };
}
