
import { Request, Response } from "express";
import { orderService } from "./order.service.js";
import { AuthRequest } from "../../middlewares/auth.middleware.js";

const createOrder = async (req: Request, res: Response) => {
  try {
    const result = await orderService.createOrder(req.body);

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create order",
    });
  }
};

const getUserOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
      return;
    }

    const result = await orderService.getUserOrders(userId);

    res.status(200).json({
      success: true,
      message: "User orders retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve user orders",
    });
  }
};


const getAllOrders = async (req: Request, res: Response) => {
  try {
    const result = await orderService.getAllOrders({
      search: String(req.query.search || ""),
      status: String(req.query.status || "all"),
      paymentStatus: String(req.query.paymentStatus || "all"),
    });

    res.status(200).json({
      success: true,
      message: "Orders retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve orders",
    });
  }
};
const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const status = String(req.body.status || "");

    const result = await orderService.updateOrderStatus(id, status);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Order not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update order",
    });
  }
};

const getOrderById = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const result = await orderService.getOrderById(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Order not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Order retrieved successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve order",
    });
  }
};

export const orderController = {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
};