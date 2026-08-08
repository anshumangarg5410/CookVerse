import { sendEmail } from "../services/email.service.js";
import welcomeEmail from "../templates/welcomeEmail.js";

const underDevEmail = async (req, res) => {

    const { to } = req.body;

    const result = await sendEmail({
        to,
        subject: "Early Access to the website",
        text: "Welcome to CookVerse! Thanks for joining our early access list.",
        html: welcomeEmail(),
    });

    res.status(200).json(result);
};

export { underDevEmail };