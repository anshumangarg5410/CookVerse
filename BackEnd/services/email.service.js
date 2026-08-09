import { BrevoClient } from "@getbrevo/brevo";

const sendEmail = async ({ to, subject, html }) => {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
        throw new Error("BREVO_API_KEY environment variable is missing.");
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

        console.log("Brevo email dispatched successfully:", data);
        return data;
    } catch (err) {
        console.error("========== BREVO EMAIL ERROR ==========");

        console.error("Status:", err.statusCode || err.status || err.response?.status);
        console.error("Details:", err.body || err.response?.data || err.message);
        
        console.error("=======================================");
        throw err;
    }
};

export { sendEmail };