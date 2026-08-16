import { BrevoClient } from "@getbrevo/brevo";
import {
    getLoginNotificationEmail,
    getPasswordChangedEmail,
    getAccountDeletedEmail,
} from "../templates/authEmails.js";

const sendEmail = async ({ to, subject, html }) => {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
        console.warn("BREVO_API_KEY environment variable is missing. Email skipped.");
        return null;
    }

    const client = new BrevoClient({ apiKey });

    try {
        const data = await client.transactionalEmails.sendTransacEmail({
            subject,
            htmlContent: html,
            sender: {
                name: "CookVerse",
                email: process.env.SENDER_EMAIL || "cookverse5410@gmail.com",
            },
            to: [{ email: to }],
        });

        console.log("Brevo email dispatched successfully to:", to);
        return data;
    } catch (err) {
        console.error("========== BREVO EMAIL ERROR ==========");
        console.error("Status:", err.statusCode || err.status || err.response?.status);
        console.error("Details:", err.body || err.response?.data || err.message);
        console.error("=======================================");
        throw err;
    }
};

export const sendLoginAlertEmail = async ({ fullName, email }) => {
    try {
        const loginTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
        return await sendEmail({
            to: email,
            subject: "Security Alert: New Login to Your CookVerse Account",
            html: getLoginNotificationEmail({ fullName, email, loginTime }),
        });
    } catch (error) {
        console.error("Failed to send login alert email:", error.message || error);
    }
};

export const sendPasswordChangedAlertEmail = async ({ fullName, email }) => {
    try {
        const changeTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
        return await sendEmail({
            to: email,
            subject: "Security Alert: Your CookVerse Password Was Changed",
            html: getPasswordChangedEmail({ fullName, email, changeTime }),
        });
    } catch (error) {
        console.error("Failed to send password changed email:", error.message || error);
    }
};

export const sendAccountDeletedAlertEmail = async ({ fullName, email }) => {
    try {
        const deletionTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
        return await sendEmail({
            to: email,
            subject: "CookVerse Account Deletion Confirmation",
            html: getAccountDeletedEmail({ fullName, email, deletionTime }),
        });
    } catch (error) {
        console.error("Failed to send account deleted email:", error.message || error);
    }
};

export { sendEmail };