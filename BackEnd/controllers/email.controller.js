import { sendEmail } from "../services/email.service.js";
import welcomeEmail from "../templates/welcomeEmail.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

const underDevEmail = async (req, res) => {
    try {
        const { to } = req.body;

        if (!to || typeof to !== "string" || !to.includes("@")) {
            return res
                .status(400)
                .json(new ApiError(400, "Please provide a valid recipient email address."));
        }

        const result = await sendEmail({
            to,
            subject: "Early Access to CookVerse",
            html: welcomeEmail(),
        });

        return res
            .status(200)
            .json(new ApiResponse(200, result, "Early access email dispatched successfully!"));
    } catch (error) {
        const statusCode = error.statusCode || error.status || error.response?.status || 500;
        const errorMessage =
            error.body?.message ||
            error.response?.body?.message ||
            error.response?.data?.message ||
            error.message ||
            "Failed to send early access email via Brevo.";

        return res
            .status(statusCode)
            .json(new ApiError(statusCode, errorMessage));
    }
};

export { underDevEmail };


