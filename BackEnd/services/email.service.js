import resend from "../config/resend.js";

const sendEmail = async ({ to, subject, html }) => {

    const { data, error } = await resend.emails.send({
        from: "onboarding@resend.dev",
        to,
        subject,
        html,
    });

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

export { sendEmail };