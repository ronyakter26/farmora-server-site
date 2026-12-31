
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";

import { toNodeHandler } from "better-auth/node";
import cropRoutes from "./modules/crop/crop.route.js";
import batchRoutes from "./modules/batch/batch.route.js";
import orderRoutes from "./modules/order/order.route.js";
import paymentRoutes from "./modules/payment/payment.route.js";
import aiRoutes from "./modules/ai/ai.route.js";
import { auth } from "./auth.js";
import mongoose from "mongoose";
import authMiddleware, { AuthRequest } from "./middlewares/auth.middleware.js";
import roleMiddleware from "./middlewares/role.middleware.js";
import adminRoutes from "./modules/admin/admin.route.js";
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
app.use(express.urlencoded({ extended: true }));

// Admin - Get All Users
app.get(
  "/api/admin/users",
  authMiddleware,
  roleMiddleware("admin"),
  async (req: AuthRequest, res) => {
    try {
      const db = mongoose.connection.db;

      if (!db) {
        res.status(500).json({
          success: false,
          message: "Database connection not found",
        });
        return;
      }

      const users = await db
        .collection("user")
        .find(
          {},
          {
            projection: {
              name: 1,
              email: 1,
              role: 1,
              phone: 1,
              district: 1,
              isVerified: 1,
              createdAt: 1,
            },
          }
        )
        .sort({ createdAt: -1 })
        .toArray();

      res.status(200).json({
        success: true,
        message: "Users retrieved successfully",
        data: users,
      });
    } catch (error) {
      console.error("Get all users error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve users",
      });
    }
  }
);

// API Routes
app.use("/api/crops", cropRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);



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
