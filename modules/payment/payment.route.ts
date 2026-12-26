
import express from "express";
import { paymentController } from "./payment.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = express.Router();

// User route
router.post(
  "/",
  authMiddleware,
  roleMiddleware("user"),
  paymentController.createPayment
);

// Admin routes
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  paymentController.getAllPayments
);

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("user", "admin"),
  paymentController.getPaymentById
);

export default router;
