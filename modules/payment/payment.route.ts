
import express from "express";
import { paymentController } from "./payment.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = express.Router();

// SSLCommerz public callback routes
router.post("/success", paymentController.paymentSuccess);
router.post("/fail", paymentController.paymentFail);
router.post("/cancel", paymentController.paymentCancel);
router.post("/ipn", paymentController.paymentIPN);

// User routes
router.post(
  "/",
  authMiddleware,
  roleMiddleware("user"),
  paymentController.createPayment
);

router.get(
  "/my-payments",
  authMiddleware,
  roleMiddleware("user"),
  paymentController.getMyPayments
);

// Admin routes
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  paymentController.getAllPayments
);

// Payment details
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("user", "admin"),
  paymentController.getPaymentById
);

export default router;
