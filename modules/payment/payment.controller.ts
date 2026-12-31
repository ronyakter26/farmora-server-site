
import { Request, Response } from "express";
import { paymentService } from "./payment.service.js";
import { AuthRequest } from "../../middlewares/auth.middleware.js";

const getFrontendUrl = () =>
  process.env.FRONTEND_URL || "http://localhost:3000";

const createPayment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { orderId } = req.body;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    if (!orderId) {
      res.status(400).json({ success: false, message: "Order ID is required" });
      return;
    }

    const result = await paymentService.createPayment(orderId, userId);

    res.status(200).json({
      success: true,
      message: "Payment session created successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create payment",
    });
  }
};

const paymentSuccess = async (req: Request, res: Response) => {
  try {
    const valId = String(req.body?.val_id || "");

    if (!valId) {
      res.redirect(`${getFrontendUrl()}/dashboard/user/payments?status=failed`);
      return;
    }

    const payment = await paymentService.validateAndCompletePayment(valId);

    res.redirect(
      `${getFrontendUrl()}/dashboard/user/payments?status=success&tranId=${encodeURIComponent(payment.tranId)}`
    );
  } catch (error) {
    console.error("Payment validation error:", error);
    res.redirect(`${getFrontendUrl()}/dashboard/user/payments?status=failed`);
  }
};

const paymentFail = async (req: Request, res: Response) => {
  try {
    const tranId = String(req.body?.tran_id || "");
    if (tranId) await paymentService.updatePaymentStatus(tranId, "failed");
  } catch (error) {
    console.error("Payment failure callback error:", error);
  }

  res.redirect(`${getFrontendUrl()}/dashboard/user/payments?status=failed`);
};

const paymentCancel = async (req: Request, res: Response) => {
  try {
    const tranId = String(req.body?.tran_id || "");
    if (tranId) await paymentService.updatePaymentStatus(tranId, "cancelled");
  } catch (error) {
    console.error("Payment cancellation callback error:", error);
  }

  res.redirect(`${getFrontendUrl()}/dashboard/user/payments?status=cancelled`);
};

const paymentIPN = async (req: Request, res: Response) => {
  try {
    const valId = String(req.body?.val_id || "");

    if (!valId) {
      res.status(400).json({ success: false, message: "Validation ID is missing" });
      return;
    }

    await paymentService.validateAndCompletePayment(valId);

    res.status(200).json({
      success: true,
      message: "IPN processed successfully",
    });
  } catch (error) {
    console.error("IPN processing error:", error);
    res.status(400).json({ success: false, message: "IPN validation failed" });
  }
};

const getMyPayments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const result = await paymentService.getMyPayments(userId);

    res.status(200).json({
      success: true,
      message: "My payments retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to retrieve payments" });
  }
};

// User can only access their own payment; Admin can access any payment.
const getPaymentById = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const userId = req.user?.id;
    const role = req.user?.role;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const result = await paymentService.getPaymentById(id);

    if (!result) {
      res.status(404).json({ success: false, message: "Payment not found" });
      return;
    }

    if (role !== "admin" && String(result.userId) !== String(userId)) {
      res.status(403).json({
        success: false,
        message: "You are not allowed to access this payment",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Payment retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to retrieve payment" });
  }
};

const getAllPayments = async (req: Request, res: Response) => {
  try {
    const result = await paymentService.getAllPayments();

    res.status(200).json({
      success: true,
      message: "Payments retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to retrieve payments" });
  }
};

export const paymentController = {
  createPayment,
  paymentSuccess,
  paymentFail,
  paymentCancel,
  paymentIPN,
  getMyPayments,
  getPaymentById,
  getAllPayments,
};
