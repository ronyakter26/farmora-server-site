
import { Router } from "express";
import mongoose from "mongoose";
import authMiddleware, { AuthRequest } from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = Router();

// Get all operators
router.get(
  "/operators",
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

      const operators = await db
        .collection("user")
        .find(
          { role: "operator" },
          {
            projection: {
              name: 1,
              email: 1,
              phone: 1,
              district: 1,
              address: 1,
              farmName: 1,
              isVerified: 1,
              createdAt: 1,
            },
          }
        )
        .sort({ createdAt: -1 })
        .toArray();

      res.status(200).json({
        success: true,
        message: "Operators retrieved successfully",
        data: operators,
      });
    } catch (error) {
      console.error("Get operators error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve operators",
      });
    }
  }
);

// Verify an operator
router.patch(
  "/operators/:id/verify",
  authMiddleware,
  roleMiddleware("admin"),
  async (req: AuthRequest, res) => {
    try {
const id = String(req.params.id);
      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          message: "Invalid operator ID",
        });
        return;
      }

      const db = mongoose.connection.db;

      if (!db) {
        res.status(500).json({
          success: false,
          message: "Database connection not found",
        });
        return;
      }

      const result = await db.collection("user").updateOne(
        {
          _id: new mongoose.Types.ObjectId(id),
          role: "operator",
        },
        {
          $set: {
            isVerified: true,
            updatedAt: new Date(),
          },
        }
      );

      if (result.matchedCount === 0) {
        res.status(404).json({
          success: false,
          message: "Operator not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Operator verified successfully",
      });
    } catch (error) {
      console.error("Verify operator error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to verify operator",
      });
    }
  }
);

export default router;
