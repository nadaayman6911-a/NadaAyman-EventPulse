require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const mongoose = require("mongoose");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./config/swagger");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const eventsRoutes = require("./routes/eventsRoutes");
const registrationsRoutes = require("./routes/registrationsRoutes");
const announcementsRoutes = require("./routes/announcementsRoutes");

const requireAuth = require("./middleware/requireAuth");
const requireRole = require("./middleware/requireRole");

const app = express();

// Ensure a DB connection exists even when app.js is invoked directly
// (e.g. on Vercel's serverless platform, which does not run server.js).
if (mongoose.connection.readyState === 0) {
  connectDB();
}

app.use(morgan("dev"));

app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/auth", authRoutes);

app.use("/api/events", eventsRoutes);

app.use("/api/registrations", registrationsRoutes);

app.use("/api/announcements", announcementsRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to EventPulse API",
  });
});

app.get("/health", (req, res) => {
  const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];

  res.status(200).json({
    status: "ok",
    environment: process.env.NODE_ENV || "development",
    uptime: process.uptime(),
    database: dbStates[mongoose.connection.readyState] || "unknown",
  });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.status(200).json({
    status: "success",
    user: req.user,
  });
});

app.get(
  "/api/auth/admin-test",
  requireAuth,
  requireRole("admin"),
  (req, res) => {
    res.status(200).json({
      status: "success",
      message: "Admin access granted",
      user: req.user,
    });
  }
);

app.use((req, res, next) => {
  res.status(404).json({
    status: "fail",
    message: "Route not found",
  });
});

app.use(errorHandler);

module.exports = app;