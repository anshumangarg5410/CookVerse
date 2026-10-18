import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

const DB_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

router.get(["/health", "/ping"], (req, res) => {
  const dbStatus = DB_STATES[mongoose.connection.readyState] || "unknown";
  const isDbReady = mongoose.connection.readyState === 1;

  // Strict check flag for external uptime monitors that require active DB connection
  if (req.query.strict === "true" && !isDbReady) {
    return res.status(503).json({
      status: "degraded",
      service: "CookVerse",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      database: {
        status: dbStatus,
      },
    });
  }

  // Standard lightweight health check: returns 200 OK immediately without database queries
  res.status(200).json({
    status: isDbReady ? "healthy" : "ok",
    service: "CookVerse",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    database: {
      status: dbStatus,
    },
  });
});

export default router;
