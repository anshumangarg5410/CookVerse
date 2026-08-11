import { sendEmail } from "../services/email.service.js";

const visitorCooldownMap = new Map();
const COOLDOWN_MS = 5 * 60 * 1000;

export const visitorLogger = (req, res, next) => {
  const rawIp =
    req.headers["x-forwarded-for"]?.split(",")[0] ||
    req.socket?.remoteAddress ||
    req.ip ||
    "Unknown IP";

  const cleanIp =
    rawIp === "::1" || rawIp === "::ffff:127.0.0.1" || rawIp === "127.0.0.1"
      ? "127.0.0.1 (Localhost)"
      : rawIp.replace(/^::ffff:/, "");

  const userAgent = req.headers["user-agent"] || "Unknown Browser/Device";
  const method = req.method;
  const url = req.originalUrl || req.url;
  const timestamp = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  req.visitorInfo = {
    ip: cleanIp,
    userAgent,
    method,
    url,
    timestamp,
  };

  console.log(
    `🌐 [VISITOR] ${timestamp} | IP: ${cleanIp} | ${method} ${url} | Device: ${userAgent}`
  );

  const now = Date.now();
  const lastNotified = visitorCooldownMap.get(cleanIp) || 0;

  if (now - lastNotified > COOLDOWN_MS) {
    visitorCooldownMap.set(cleanIp, now);

    const adminEmail =
      process.env.ADMIN_EMAIL ||
      process.env.SENDER_EMAIL ||
      "cookverse5410@gmail.com";

    const emailSubject = `🔔 New CookVerse Visitor Alert (${cleanIp})`;
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #0b0a09; color: #ffffff; border-radius: 12px;">
        <h2 style="color: #f59e0b; margin-bottom: 16px;">🌐 New Visitor Logged on CookVerse</h2>
        <table style="width: 100%; border-collapse: collapse; color: #d4d4d4;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; width: 120px; color: #a3a3a3;">Time (IST):</td>
            <td style="padding: 8px 0;">${timestamp}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #a3a3a3;">IP Address:</td>
            <td style="padding: 8px 0; color: #38bdf8;">${cleanIp}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #a3a3a3;">Endpoint:</td>
            <td style="padding: 8px 0; color: #34d399;">${method} ${url}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #a3a3a3;">Device / Browser:</td>
            <td style="padding: 8px 0; font-size: 13px;">${userAgent}</td>
          </tr>
        </table>
        <hr style="border: 0; border-top: 1px solid #333; margin: 20px 0;" />
        <p style="font-size: 12px; color: #737373; margin: 0;">
          CookVerse Automated Visitor Alert • 5-minute cooldown active for IP ${cleanIp}
        </p>
      </div>
    `;

    sendEmail({
      to: adminEmail,
      subject: emailSubject,
      html: emailHtml,
    }).catch((err) => {
      console.error(
        "⚠️ Failed to dispatch visitor notification email:",
        err.message
      );
    });
  }

  next();
};
