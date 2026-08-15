import emailable from "../config/emailable.config.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

const checkEmail = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email || typeof email !== "string" || !email.includes("@")) {
            return res
                .status(400)
                .json(new ApiError(400, "Please provide a valid email address."));
        }

        const response = await emailable.verify(email);
        return res
            .status(200)
            .json(new ApiResponse(200, response, "Email verified successfully"));
    } catch (error) {
        console.log("Error in checking email: ", error);
        const statusCode = error.code || error.statusCode || error.status || 500;
        const message = error.message || "Failed to verify email via Emailable.";
        return res
            .status(statusCode)
            .json(new ApiError(statusCode, message));
    }
};

export { checkEmail };