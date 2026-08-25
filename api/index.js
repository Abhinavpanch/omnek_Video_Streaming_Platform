import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";

import userRoutes from "../BackEnd/routes/user.routes.js";
import homeRoutes from "../BackEnd/routes/home.routes.js";
import videoRoutes from "../BackEnd/routes/video.routes.js";

const app = express();

/* ── MongoDB connection (cached across warm invocations) ── */
let cached = null;

async function connectDB() {
  if (cached) return cached;
  cached = await mongoose.connect(process.env.MONGO_URL, {
    serverSelectionTimeoutMS: 5000,
  });
  return cached;
}

/* ── Middleware ── */
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ── Routes (mounted under /api) ── */
app.get("/api", (req, res) => {
  res.json({ success: true, message: "OMNEK API is running" });
});

app.get("/api", homeRoutes);
app.use("/api/u", userRoutes);
app.use("/api/video", videoRoutes);

/* ── Health check ── */
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/* ── Vercel serverless handler ── */
export default async function handler(req, res) {
  await connectDB();
  return app(req, res);
}
