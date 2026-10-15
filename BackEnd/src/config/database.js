import mongoose from "mongoose";

/**
 * Mask sensitive credentials from MongoDB URI for safe logging
 */
function sanitizeMongoUri(uri) {
  if (!uri) return "";
  try {
    return uri.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@");
  } catch {
    return "[hidden-uri]";
  }
}

/**
 * Connect to MongoDB Atlas
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGODB_URI || process.env.MONGODB_URL;

  if (!mongoUri) {
    throw new Error("MONGODB_URI or MONGODB_URL is required in .env to connect to the database.");
  }

  const dbName = process.env.DB_NAME || "CookVerse";
  const sanitized = sanitizeMongoUri(mongoUri);

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName,
      serverSelectionTimeoutMS: 8000,
      autoIndex: process.env.NODE_ENV !== "production",
    });

    console.log(`✅ MongoDB Connected to database "${dbName}" at host: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB connection failed (${sanitized}):`, error.message);
    throw error;
  }
}

/**
 * Disconnect from MongoDB (for graceful shutdown and test isolation)
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log("ℹ️  MongoDB disconnected.");
  }
}

// Global Connection Event Listeners
mongoose.connection.on("disconnected", () => {
  if (process.env.NODE_ENV !== "test") {
    console.warn("⚠️  MongoDB disconnected unexpectedly.");
  }
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB connection error:", err.message);
});

export default connectDB;
