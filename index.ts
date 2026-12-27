
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";

import { toNodeHandler } from "better-auth/node";
import { auth } from "./src/lib/auth.ts";
import cropRoutes from "./modules/crop/crop.route.js";
import batchRoutes from "./modules/batch/batch.route.js";
import orderRoutes from "./modules/order/order.route.js";
import paymentRoutes from "./modules/payment/payment.route.js";
import aiRoutes from "./modules/ai/ai.route.js";

const PORT = Number(process.env.PORT) || 5000;
const app = express();

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

// BetterAuth Route
app.all(/^\/api\/auth(\/.*)?$/, toNodeHandler(auth));

// Middleware
app.use(express.json());

// API Routes
app.use("/api/crops", cropRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/ai", aiRoutes);

// Home Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Farmora Server!",
  });
});

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server connection failed:", error);
    process.exit(1);
  }
};

startServer();
