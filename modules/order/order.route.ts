import express from "express";
import { orderController } from "./order.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = express.Router();

// User routes
router.post(
  "/",
  authMiddleware,
  roleMiddleware("user"),
  orderController.createOrder
);

router.get(
  "/my-orders",
  authMiddleware,
  roleMiddleware("user"),
  orderController.getUserOrders
);

// Admin routes
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  orderController.getAllOrders
);

router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("admin"),
  orderController.updateOrderStatus
);

// Get order by ID
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("user", "admin"),
  orderController.getOrderById
);

export default router;