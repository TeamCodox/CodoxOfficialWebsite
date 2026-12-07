import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import contactRoutes from "./routes/contact.routes.js";
import errorHandler from "./middleware/errorHandler.js";
import requestLogger from "./middleware/requestLogger.js";

const app = express();

// Trust the first proxy (Vercel edge / reverse proxy) for accurate req.ip
app.set("trust proxy", 1);

// Global middleware
app.use(requestLogger);
app.use(express.json({ limit: "10kb" }));

app.use(
  cors({
    origin: env.frontendUrl,
    methods: ["POST"],
  })
);

// Health check route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Codox backend is running.",
  });
});

// API routes
app.use("/api/contact", contactRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;