import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cache the raw template in memory
let cachedTemplate = null;

/**
 * Safely escape text to prevent HTML injection / XSS
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Generate user initials (max 2 characters)
 */
export function getUserInitials(name) {
  if (!name || typeof name !== "string") return "CV";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Format timestamp with consistent timezone (IST & UTC)
 */
export function formatEmailTimestamp(date) {
  if (!date) return "Not available";
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "Not available";

  try {
    const istFormatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(d);

    const utcHours = String(d.getUTCHours()).padStart(2, "0");
    const utcMinutes = String(d.getUTCMinutes()).padStart(2, "0");

    return `${istFormatted} IST (${utcHours}:${utcMinutes} UTC)`;
  } catch (_err) {
    return d.toISOString();
  }
}

/**
 * Parse client information safely from request headers
 */
export function parseClientMetadata(req) {
  if (!req) {
    return {
      platform: "Web / Application",
      clientInfo: "CookVerse Client",
      ipAddress: null,
    };
  }

  const userAgent = (req.headers && req.headers["user-agent"]) || "";

  // Identify platform safely
  let platform = "Web Browser";
  if (/windows phone/i.test(userAgent)) platform = "Windows Phone";
  else if (/win/i.test(userAgent)) platform = "Windows";
  else if (/android/i.test(userAgent)) platform = "Android";
  else if (/iphone|ipad|ipod/i.test(userAgent)) platform = "iOS";
  else if (/mac/i.test(userAgent)) platform = "macOS";
  else if (/linux/i.test(userAgent)) platform = "Linux";

  // Identify browser/client safely
  let clientInfo = "Standard Web Browser";
  if (/edg/i.test(userAgent)) {
    const match = userAgent.match(/Edg\/([\d.]+)/);
    clientInfo = `Microsoft Edge ${match ? match[1].split(".")[0] : ""}`.trim();
  } else if (/chrome|crios/i.test(userAgent) && !/opr|opera/i.test(userAgent)) {
    const match = userAgent.match(/(?:Chrome|CriOS)\/([\d.]+)/);
    clientInfo = `Google Chrome ${match ? match[1].split(".")[0] : ""}`.trim();
  } else if (/firefox|fxios/i.test(userAgent)) {
    const match = userAgent.match(/(?:Firefox|FxiOS)\/([\d.]+)/);
    clientInfo = `Mozilla Firefox ${match ? match[1].split(".")[0] : ""}`.trim();
  } else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) {
    const match = userAgent.match(/Version\/([\d.]+)/);
    clientInfo = `Apple Safari ${match ? match[1].split(".")[0] : ""}`.trim();
  } else if (/postman/i.test(userAgent)) {
    clientInfo = "Postman API Client";
  } else if (/curl/i.test(userAgent)) {
    clientInfo = "cURL API Client";
  } else if (userAgent.length > 0) {
    clientInfo = userAgent.slice(0, 50);
  }

  // Extract client IP safely (excluding untrusted forwarding if not configured)
  let ipAddress = null;
  const forwarded = req.headers && req.headers["x-forwarded-for"];
  if (forwarded) {
    ipAddress = String(forwarded).split(",")[0].trim();
  } else if (req.socket && req.socket.remoteAddress) {
    ipAddress = req.socket.remoteAddress;
  } else if (req.ip) {
    ipAddress = req.ip;
  }

  // Normalize IPv6 localhost
  if (ipAddress === "::1" || ipAddress === "::ffff:127.0.0.1") {
    ipAddress = "127.0.0.1 (Localhost)";
  }

  return {
    platform,
    clientInfo,
    ipAddress,
  };
}

/**
 * Load HTML template from disk or cache
 */
function getHtmlTemplate() {
  if (cachedTemplate) return cachedTemplate;

  const templatePath = path.resolve(__dirname, "../templates/userNotification.html");
  if (fs.existsSync(templatePath)) {
    cachedTemplate = fs.readFileSync(templatePath, "utf-8");
    return cachedTemplate;
  }

  throw new Error(`Email notification template not found at: ${templatePath}`);
}

/**
 * Render user notification HTML and plain-text email content
 *
 * @param {Object} options
 * @param {'registration'|'login'} options.eventType
 * @param {Object} options.user
 * @param {Object} [options.clientMetadata]
 * @param {Date} [options.eventTimestamp]
 * @param {Object} [options.stats]
 * @returns {{ html: string, text: string, subject: string }}
 */
export function renderUserNotificationEmail({
  eventType = "registration",
  user = {},
  clientMetadata = {},
  eventTimestamp = new Date(),
  stats = {},
}) {
  const isRegistration = eventType === "registration";

  // Event-specific texts according to Section 6 and 10 of prompt
  const eventBadge = isRegistration ? "NEW USER" : "USER LOGIN";
  const heroTitle = isRegistration ? "A new foodie has joined" : "A user just logged into";
  const heroHighlight = "CookVerse!";
  const heroDescription = isRegistration
    ? "A user has just created an account on your website."
    : "A user has successfully logged into your website.";
  const eventStatusText = isRegistration ? "New User" : "Login Successful";
  const eventDescriptionBadge = isRegistration ? "Registered Successfully" : "Logged In Successfully";
  const subject = isRegistration ? "CookVerse | New User Registered" : "CookVerse | User Login Alert";

  // Format details
  const name = user.name || "CookVerse Member";
  const email = user.email || "Not available";
  const userId = user.id || user._id ? String(user.id || user._id) : "Not available";
  const initials = getUserInitials(name);
  const formattedEventTime = formatEmailTimestamp(eventTimestamp);
  const formattedAccountCreated = formatEmailTimestamp(user.createdAt || eventTimestamp);
  const authMethod = "Email & Password";
  const platform = clientMetadata.platform || "Web / Application";
  const clientInfo = clientMetadata.clientInfo || "Web Browser";

  // Build optional metadata rows (e.g. IP address) safely
  let optionalMetadataRows = "";
  if (clientMetadata.ipAddress) {
    optionalMetadataRows += `
      <tr>
        <td class="detail-label">IP Address</td>
        <td class="detail-value">${escapeHtml(clientMetadata.ipAddress)}</td>
      </tr>`;
  }

  // Stats formatting
  const totalUsersStr = stats.totalUsers !== undefined && stats.totalUsers !== null ? String(stats.totalUsers) : "N/A";
  const newUsersThisWeekStr =
    stats.newUsersThisWeek !== undefined && stats.newUsersThisWeek !== null ? String(stats.newUsersThisWeek) : "N/A";
  const eventCountTodayStr =
    stats.eventCountToday !== undefined && stats.eventCountToday !== null ? String(stats.eventCountToday) : "N/A";

  // Retrieve raw template
  const rawHtml = getHtmlTemplate();

  // Safely replace all placeholders
  const renderedHtml = rawHtml
    .replace(/\{\{eventBadge\}\}/g, escapeHtml(eventBadge))
    .replace(/\{\{heroTitle\}\}/g, escapeHtml(heroTitle))
    .replace(/\{\{heroHighlight\}\}/g, escapeHtml(heroHighlight))
    .replace(/\{\{heroDescription\}\}/g, escapeHtml(heroDescription))
    .replace(/\{\{eventType\}\}/g, escapeHtml(eventStatusText))
    .replace(/\{\{userInitials\}\}/g, escapeHtml(initials))
    .replace(/\{\{userName\}\}/g, escapeHtml(name))
    .replace(/\{\{userEmail\}\}/g, escapeHtml(email))
    .replace(/\{\{userId\}\}/g, escapeHtml(userId))
    .replace(/\{\{eventTimestamp\}\}/g, escapeHtml(formattedEventTime))
    .replace(/\{\{authMethod\}\}/g, escapeHtml(authMethod))
    .replace(/\{\{platform\}\}/g, escapeHtml(platform))
    .replace(/\{\{clientInfo\}\}/g, escapeHtml(clientInfo))
    .replace(/\{\{accountCreatedAt\}\}/g, escapeHtml(formattedAccountCreated))
    .replace(/\{\{eventDescription\}\}/g, escapeHtml(eventDescriptionBadge))
    .replace(/\{\{optionalMetadataRows\}\}/g, optionalMetadataRows)
    .replace(/\{\{totalUsers\}\}/g, escapeHtml(totalUsersStr))
    .replace(/\{\{newUsersThisWeek\}\}/g, escapeHtml(newUsersThisWeekStr))
    .replace(/\{\{eventCountToday\}\}/g, escapeHtml(eventCountTodayStr));

  // Plain-text alternative for email client compatibility
  const plainText = `
CookVerse Notification: ${eventBadge}
========================================

${heroTitle} ${heroHighlight}
${heroDescription}

USER DETAILS:
- Name: ${name}
- Email: ${email}
- User ID: ${userId}
- Event Time: ${formattedEventTime}
- Authentication: ${authMethod}
- Platform: ${platform}
- App / Browser: ${clientInfo}
- Account Created: ${formattedAccountCreated}
${clientMetadata.ipAddress ? `- IP Address: ${clientMetadata.ipAddress}\n` : ""}

COOKVERSE STATS:
- Total Users: ${totalUsersStr}
- New This Week: ${newUsersThisWeekStr}
- Events Today: ${eventCountTodayStr}

--
CookVerse - AI THAT COOKS SMILES
This is an automated notification from CookVerse. Please do not reply.
`.trim();

  return {
    subject,
    html: renderedHtml,
    text: plainText,
  };
}
