import Payment from "./payment.model.js";
import Order from "../order/order.model.js";

const createPayment = async (orderId: string) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.status !== "delivered") {
    throw new Error("Payment is allowed only for delivered orders");
  }

  if (order.paymentStatus === "paid") {
    throw new Error("This order has already been paid");
  }

  const existingPayment = await Payment.findOne({
    orderId,
    status: "pending",
  });

  if (existingPayment) {
    return existingPayment;
  }

  const result = await Payment.create({
    orderId: order._id,
    userId: order.userId,
    userEmail: order.userEmail,
    tranId: order.tranId,
    amount: order.totalAmount,
    currency: "BDT",
    status: "pending",
    paymentMethod: "SSLCommerz",
  });

  return result;
};

const getMyPayments = async (userId: string) => {
  const result = await Payment.find({ userId })
    .populate("orderId")
    .sort({ createdAt: -1 });

  return result;
};

const getPaymentById = async (id: string) => {
  const result = await Payment.findById(id).populate("orderId");
  return result;
};

const getAllPayments = async () => {
  const result = await Payment.find()
    .populate("orderId")
    .sort({ createdAt: -1 });

  return result;
};

export const paymentService = {
  createPayment,
  getMyPayments,
  getPaymentById,
  getAllPayments,
};