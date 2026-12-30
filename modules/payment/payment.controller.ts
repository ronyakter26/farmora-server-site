import { Request, Response } from "express";
import { paymentService } from "./payment.service.js";
import { AuthRequest } from "../../middlewares/auth.middleware.js";

const createPayment = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
      return;
    }

    const result = await paymentService.createPayment(orderId);

    res.status(201).json({
      success: true,
      message: "Payment created successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create payment",
    });
  }
};

const getMyPayments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const result = await paymentService.getMyPayments(userId);

    res.status(200).json({
      success: true,
      message: "My payments retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve payments",
    });
  }
};

const getPaymentById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const result = await paymentService.getPaymentById(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Payment not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Payment retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve payment",
    });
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
    res.status(500).json({
      success: false,
      message: "Failed to retrieve payments",
    });
  }
};

export const paymentController = {
  createPayment,
  getMyPayments,
  getPaymentById,
  getAllPayments,
};