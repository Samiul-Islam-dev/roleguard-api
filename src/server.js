import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("Startup error: JWT_SECRET must be set and contain at least 32 characters.");
  process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigin = process.env.CLIENT_URL || "*";
app.use(cors({
  origin: allowedOrigin === "*" ? "*" : allowedOrigin.split(",").map((value) => value.trim()),
  credentials: allowedOrigin !== "*"
}));
app.use(express.json({ limit: "10kb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Try again later." }
});

app.get("/api/v1/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    service: "RoleGuard API",
    status: isConnected ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    database: isConnected ? "connected" : "disconnected"
  });
});

app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/items", itemRoutes);
app.use(express.static(path.resolve(__dirname, "../public")));
app.get("/", (req, res) => res.sendFile(path.resolve(__dirname, "../public/index.html")));

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

app.use((error, req, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with that unique value already exists." });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ success: false, message: error.message });
  }
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error." });
});

await connectDB();
app.listen(PORT, () => console.log(`RoleGuard API running at http://localhost:${PORT}`));