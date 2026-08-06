import { sendEmail } from "../services/email.service.js";

const underDevEmail = async (req, res) => {

    const { to } = req.body;

    const result = await sendEmail({
        to,
        subject: "CookVerse Ready Status",
        html: "<h1>Hello from CookVerse, Thank You for regisgering, you will notified when cookVerse will be in production :-) 🚀</h1>",
    });

    res.status(200).json(result);
};

export { underDevEmail };