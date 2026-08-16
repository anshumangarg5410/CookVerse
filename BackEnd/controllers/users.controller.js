import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import {
    sendLoginAlertEmail,
    sendPasswordChangedAlertEmail,
    sendAccountDeletedAlertEmail,
} from "../services/email.service.js";

const generateAccessAndRefereshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) {
            throw new ApiError(404, "User not found for token generation");
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(
            500,
            "Something went wrong while generating refresh and access tokens"
        );
    }
};

const getCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
});

export const registerUser = asyncHandler(async (req, res) => {
    const { fullName, email, username, password, dietaryPreferences, intolerances, skillLevel } = req.body;

    if (
        !fullName || typeof fullName !== "string" || fullName.trim() === "" ||
        !email || typeof email !== "string" || email.trim() === "" ||
        !username || typeof username !== "string" || username.trim() === "" ||
        !password || typeof password !== "string" || password.trim() === ""
    ) {
        throw new ApiError(400, "All required fields (fullName, email, username, password) are mandatory");
    }

    const existedUser = await User.findOne({
        $or: [{ username: username.toLowerCase().trim() }, { email: email.toLowerCase().trim() }],
    });

    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists");
    }

    const user = await User.create({
        fullName: fullName.trim(),
        username: username.toLowerCase().trim(),
        email: email.toLowerCase().trim(),
        password: password.trim(),
        dietaryPreferences: Array.isArray(dietaryPreferences) ? dietaryPreferences : [],
        intolerances: Array.isArray(intolerances) ? intolerances : [],
        skillLevel: ["beginner", "intermediate", "advanced"].includes(skillLevel) ? skillLevel : "beginner",
    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user");
    }

    return res
        .status(201)
        .json(new ApiResponse(201, createdUser, "User registered successfully"));
});

export const loginUser = asyncHandler(async (req, res) => {
    const { email, username, password } = req.body;

    const identifier = (email || username || "").toString().toLowerCase().trim();

    if (!identifier) {
        throw new ApiError(400, "Username or email is required");
    }

    if (!password || typeof password !== "string" || password.trim() === "") {
        throw new ApiError(400, "Password is required");
    }

    const user = await User.findOne({
        $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    const isPasswordValid = await user.isPasswordCorrect(password.trim());

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid user credentials");
    }

    const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(user._id);

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

    // Asynchronously dispatch login notification email
    sendLoginAlertEmail({
        fullName: user.fullName,
        email: user.email,
    }).catch((err) => console.error("Login alert email failed:", err));

    const options = getCookieOptions();

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken,
                },
                "User logged in successfully"
            )
        );
});

export const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1,
            },
        },
        {
            new: true,
        }
    );

    const options = getCookieOptions();

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "User logged out successfully"));
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request - Refresh token required");
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET || "cookverse_refresh_token_secret_key_88392"
        );

        const user = await User.findById(decodedToken?._id);

        if (!user) {
            throw new ApiError(401, "Invalid refresh token");
        }

        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired or has been used");
        }

        const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefereshTokens(user._id);

        const options = getCookieOptions();

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", newRefreshToken, options)
            .json(
                new ApiResponse(
                    200,
                    { accessToken, refreshToken: newRefreshToken },
                    "Access token refreshed successfully"
                )
            );
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(401, error?.message || "Invalid refresh token");
    }
});

export const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

export const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        throw new ApiError(400, "Old password and new password are required");
    }

    const user = await User.findById(req.user?._id);
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old password");
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    // Asynchronously dispatch password change notification email
    sendPasswordChangedAlertEmail({
        fullName: user.fullName,
        email: user.email,
    }).catch((err) => console.error("Password change email failed:", err));

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Password changed successfully"));
});

export const updateAccountDetails = asyncHandler(async (req, res) => {
    const { fullName, dietaryPreferences, intolerances, skillLevel } = req.body;

    const updateFields = {};
    if (fullName && typeof fullName === "string") updateFields.fullName = fullName.trim();
    if (Array.isArray(dietaryPreferences)) updateFields.dietaryPreferences = dietaryPreferences;
    if (Array.isArray(intolerances)) updateFields.intolerances = intolerances;
    if (skillLevel && ["beginner", "intermediate", "advanced"].includes(skillLevel)) updateFields.skillLevel = skillLevel;

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: updateFields,
        },
        { new: true }
    ).select("-password -refreshToken");

    return res
        .status(200)
        .json(new ApiResponse(200, user, "Account details updated successfully"));
});

export const deleteAccount = asyncHandler(async (req, res) => {
    const userId = req.user?._id;
    const userEmail = req.user?.email;
    const userFullName = req.user?.fullName;

    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
        throw new ApiError(404, "User account not found");
    }

    // Asynchronously dispatch account deletion notification email
    sendAccountDeletedAlertEmail({
        fullName: userFullName,
        email: userEmail,
    }).catch((err) => console.error("Account deleted email failed:", err));

    const options = getCookieOptions();

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "Account deleted successfully"));
});
