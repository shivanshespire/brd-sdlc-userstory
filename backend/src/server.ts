import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import connectDB from "./config/db";

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware — open CORS (token-based auth, no cookies)
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import authRoutes from "./routes/authRoutes";
import projectRoutes from "./routes/projectRoutes";
import requirementRoutes from "./routes/requirementRoutes";
import brdRoutes from "./routes/brdRoutes";
import userStoryRoutes from "./routes/userStoryRoutes";

// Serve uploads directory
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/requirements", requirementRoutes);
app.use("/api/brd", brdRoutes);
app.use("/api/user-stories", userStoryRoutes);

// Basic route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Health check endpoint for deployment
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Start Server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
