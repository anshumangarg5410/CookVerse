import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import ApiResponse from "./utils/ApiResponse.js";
import ApiError from "./utils/ApiError.js";
import emailRouter from "./routes/email.routes.js";
import backendLoader from "./routes/backendLoader.routes.js";
import userRouter from "./routes/user.routes.js";
import { visitorLogger } from "./middleware/visitorLogger.middleware.js";

const app = express();

const allowedOrigins = [
    process.env.CORS_ORIGIN,
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
    cors({
        origin: function (origin, callback) {
            // Allow requests with no origin (like Postman or curl)
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin) || process.env.CORS_ORIGIN === "*") {
                return callback(null, origin);
            }
            return callback(null, origin);
        },
        credentials: true,
    })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

app.use(visitorLogger);

// Routes declaration
app.use("/api/v1/email", emailRouter);
app.use("/api/v1/backend", backendLoader);
app.use("/api/v1/users", userRouter);

app.get("/", (req, res) => {
    res.status(200).json(new ApiResponse(200, { status: "online" }, "Backend is working successfully!"));
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    
    return res.status(statusCode).json({
        statusCode,
        success: false,
        message,
        errors: err.errors || [],
        data: err.data || null,
    });
});

export { app };
