import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import authRoutes from "./routes/auth.routes.js";
import healthRoutes from "./routes/health.routes.js";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware.js";

const app = express();

const clientUrl = process.env.CLIENT_URL || process.env.CORS_ORIGIN || "http://localhost:5173";
const isProduction = process.env.NODE_ENV === "production";
const isTest = process.env.NODE_ENV === "test";

// 1. Security HTTP Headers
app.use(helmet());

// 2. CORS Configuration
const allowedOrigins = [
  clientUrl,
  "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin || allowedOrigins.includes(origin) || clientUrl === "*") {
        return callback(null, true);
      }
      return callback(new Error(`CORS error: Origin ${origin} is not allowed.`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 3. HTTP Request Logging (disabled during automated test runs)
if (!isTest) {
  app.use(morgan(isProduction ? "combined" : "dev"));
}

// 4. Body & Cookie Parsing
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// 5. Root Welcome Route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CookVerse API is running.",
    docs: "/api/health",
  });
});

// 6. Mount Application Routes
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);

// 7. Not Found (404) & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
