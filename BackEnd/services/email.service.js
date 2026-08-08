import transporter from "../config/nodeMailer.js";

const sendEmail = async ({ to, subject, html }) => {

    await transporter.verify();
    console.log("SMTP connection successful");

    const info = await transporter.sendMail({
        from: `"CookVerse" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    });

    return info;
};
export { sendEmail };