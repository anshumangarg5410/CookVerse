import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

const DB_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

router.get("/health", (_req, res) => {
  const dbStatus = DB_STATES[mongoose.connection.readyState] || "unknown";

  const isHealthy = mongoose.connection.readyState === 1;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "healthy" : "degraded",
    service: "CookVerse",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    database: {
      status: dbStatus,
    },
  });
});

export default router;
