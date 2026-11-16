import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import authRoutes from "./routes/auth.routes.js";
import healthRoutes from "./routes/health.routes.js";
import syncRoutes from "./routes/sync.routes.js";
import recipeRoutes from "./routes/recipe.routes.js";
import productRoutes from "./routes/product.routes.js";
import scannerRoutes from "./routes/scannerRoutes.js";
import newsletterRoutes from "./routes/newsletter.routes.js";
import supportRoutes from "./routes/support.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import foodLogRoutes from "./routes/foodLog.routes.js";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware.js";
import { globalApiRateLimiter } from "./middleware/rateLimit.middleware.js";

const app = express();

// Trust reverse proxy hops (e.g. Render, Heroku, Cloudflare) for accurate client IP in express-rate-limit
app.set("trust proxy", 1);

const clientUrl = process.env.CLIENT_URL || process.env.CORS_ORIGIN || "http://localhost:5173";
const isProduction = process.env.NODE_ENV === "production";
const isTest = process.env.NODE_ENV === "test";

// 1. Security HTTP Headers
app.use(helmet());

// 2. CORS Configuration
const allowedOrigins = [
  clientUrl,
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  process.env.CORS_ORIGIN,
  "http://localhost:5173",
  "https://www.anshumangarg5410.tech",
  "https://anshumangarg5410.tech",
  "http://localhost:3000",
  "http://localhost:8081",
  "http://localhost:19006",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:8081",
  "http://127.0.0.1:19006",
].filter(Boolean);

const isDevOrigin = (origin) => {
  if (!origin) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  if (/^http:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(origin)) return true;
  if (/^https?:\/\/.*\.exp\.direct(:\d+)?$/.test(origin)) return true;
  return false;
};

const isAllowedOrigin = (origin) => {
  // Native mobile apps (React Native / Expo) and same-origin or server-to-server requests lack Origin header
  if (!origin) return true;

  if (allowedOrigins.includes(origin)) return true;

  try {
    const { hostname } = new URL(origin);
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.endsWith(".vercel.app") ||
      hostname === "cookverse5410.vercel.app" ||
      hostname === "cookverse.app" ||
      hostname === "anshumangarg5410.tech" ||
      hostname.endsWith(".anshumangarg5410.tech")
    ) {
      return true;
    }
  } catch {}

  if (!isProduction && isDevOrigin(origin)) return true;
  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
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

// 4. Body & Cookie Parsing (10MB limit to support packaging label photos)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// 5. Global API Rate Limiter
app.use("/api", globalApiRateLimiter);

// 6. Root Welcome Route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CookVerse API is running.",
    docs: "/api/health",
  });
});

// 7. Mount Application Routes
// Mount health and ping routes at root (/health, /ping) and API prefix (/api/health, /api/ping)
app.use("/", healthRoutes);
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/user", syncRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/products", productRoutes);
app.use("/api/scanner", scannerRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/food-log", foodLogRoutes);

// 7. Not Found (404) & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
