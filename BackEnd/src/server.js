import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

import app from "./app.js";
import { connectDB, disconnectDB } from "./config/database.js";

let server = null;

const PORT = parseInt(process.env.PORT || "8000", 10);
const NODE_ENV = process.env.NODE_ENV || "development";

async function startServer() {
  try {
    // 1. Connect to MongoDB Atlas
    console.log("⏳ Connecting to MongoDB Atlas...");
    await connectDB();

    // 2. Start HTTP Server
    server = app.listen(PORT, () => {
      console.log(`🚀 CookVerse Server running in [${NODE_ENV}] mode on port ${PORT}`);
      console.log(`📡 Base API URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error("❌ Fatal error during server startup:", error.message);
    process.exit(1);
  }
}

/**
 * Graceful Shutdown Handler
 */
async function shutdown(signal) {
  console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

  if (server) {
    server.close(async () => {
      console.log("🔒 HTTP server closed.");
      try {
        await disconnectDB();
        console.log("✅ Graceful shutdown completed.");
        process.exit(0);
      } catch (err) {
        console.error("❌ Error during database disconnect:", err);
        process.exit(1);
      }
    });

    // Force close after 10 seconds if hanging
    setTimeout(() => {
      console.error("⚠️ Forcefully terminating server after timeout.");
      process.exit(1);
    }, 10000).unref();
  } else {
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();

export { app, server };
