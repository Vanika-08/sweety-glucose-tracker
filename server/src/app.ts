import express from "express";
import cors from "cors";
import { env } from "./config/env";
import prisma from "./config/prisma";
import { AppError } from "./utils/AppError";
import { errorHandler } from "./middleware/error.middleware";
import authRoutes from "./routes/auth.routes";
import readingRoutes from "./routes/reading.routes";
import reportRoutes from "./routes/report.routes";

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    origin: env.CLIENT_URL,
  }),
);

app.use(express.json({ limit: "100kb" }));

// Health check endpoint
app.get("/api/health", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Sweety API is running",
      database: "connected",
    });
  } catch {
    next(new AppError("Database connection unavailable.", 503));
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

// Handle unknown routes
app.use((req, res, next) => {
  next(new AppError("Route not found.", 404));
});

// Global error handler
app.use(errorHandler);

export default app;
