import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import ApiResponse from "./utils/ApiResponse.js";
import ApiError from "./utils/ApiError.js";
import emailRouter from "./routes/email.routes.js";
import backendLoader from "./routes/backendLoader.routes.js";
import userRouter from "./routes/user.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";
import recipeRouter from "./routes/recipe.routes.js";
import vaultRouter from "./routes/vault.routes.js";
import pantryRouter from "./routes/pantry.routes.js";
import nutritionRouter from "./routes/nutrition.routes.js";
import plannerRouter from "./routes/planner.routes.js";
import cookingRouter from "./routes/cooking.routes.js";
import scannerRouter from "./routes/scanner.routes.js";
import aiRouter from "./routes/ai.routes.js";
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
app.use("/api/v1/dashboard", dashboardRouter);
app.use("/api/v1/recipes", recipeRouter);
app.use("/api/v1/vault", vaultRouter);
app.use("/api/v1/pantry", pantryRouter);
app.use("/api/v1/nutrition", nutritionRouter);
app.use("/api/v1/planner", plannerRouter);
app.use("/api/v1/cooking", cookingRouter);
app.use("/api/v1/scanner", scannerRouter);
app.use("/api/v1/ai", aiRouter);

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
