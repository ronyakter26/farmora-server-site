
import Order from "./order.model.js";
import Batch from "../batch/batch.model.js";

interface CreateOrderPayload {
  batchId: string;
  userId: string;
  userName: string;
  userEmail: string;
  quantityKg: number;
  deliveryAddress: string;
  phone: string;
}

const createOrder = async (payload: CreateOrderPayload) => {
  const batch = await Batch.findById(payload.batchId);

  if (!batch) {
    throw new Error("Batch not found");
  }

  if (batch.status !== "open") {
    throw new Error("This batch is not available for order");
  }

  if (new Date(batch.harvestDate) <= new Date()) {
    throw new Error("Harvest date has already passed");
  }

  if (payload.quantityKg < batch.minOrderKg) {
    throw new Error(
      `Minimum order quantity is ${batch.minOrderKg} kg`
    );
  }

  if (payload.quantityKg > batch.availableKg) {
    throw new Error("Not enough quantity available");
  }

  const totalAmount =
    payload.quantityKg * batch.pricePerKg + batch.deliveryCharge;

  const tranId = `FARMORA-${Date.now()}-${Math.floor(
    Math.random() * 10000
  )}`;

  const result = await Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    userId: payload.userId,
    userName: payload.userName,
    userEmail: payload.userEmail,
    quantityKg: payload.quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount,
    deliveryAddress: payload.deliveryAddress,
    phone: payload.phone,
    status: "pending",
    paymentStatus: "unpaid",
    tranId,
  });

  return result;
};

const getUserOrders = async (userId: string) => {
  const result = await Order.find({ userId })
    .populate("batchId", "image farmName harvestDate")
    .sort({ createdAt: -1 });

  return result;
};

const getAllOrders = async () => {
  const result = await Order.find().sort({
    createdAt: -1,
  });

  return result;
};

const getOrderById = async (id: string) => {
  const result = await Order.findById(id);
  return result;
};

export const orderService = {
  createOrder,
  getUserOrders,
  getAllOrders,
  getOrderById,
};
