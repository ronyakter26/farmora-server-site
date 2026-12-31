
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

interface OrderQuery {
  search?: string;
  status?: string;
  paymentStatus?: string;
}

const createOrder = async (payload: CreateOrderPayload) => {
  const quantityKg = Number(payload.quantityKg);

  if (!Number.isFinite(quantityKg) || quantityKg <= 0) {
    throw new Error("Invalid order quantity");
  }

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

  if (quantityKg < batch.minOrderKg) {
    throw new Error(`Minimum order quantity is ${batch.minOrderKg} kg`);
  }

  // Atomically reserve stock to prevent overselling
  const reservedBatch = await Batch.findOneAndUpdate(
    {
      _id: payload.batchId,
      status: "open",
      harvestDate: { $gt: new Date() },
      availableKg: { $gte: quantityKg },
    },
    {
      $inc: { availableKg: -quantityKg },
    },
    {
      new: true,
    }
  );

  if (!reservedBatch) {
    throw new Error("Not enough quantity available");
  }

  const totalAmount =
    quantityKg * batch.pricePerKg + batch.deliveryCharge;

  const tranId = `FARMORA-${Date.now()}-${Math.floor(
    Math.random() * 10000
  )}`;

  try {
    const result = await Order.create({
      batchId: batch._id,
      batchTitle: batch.title,
      cropName: batch.cropName,
      userId: payload.userId,
      userName: payload.userName,
      userEmail: payload.userEmail,
      quantityKg,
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
  } catch (error) {
    // Restore reserved stock if order creation fails
    await Batch.findByIdAndUpdate(batch._id, {
      $inc: { availableKg: quantityKg },
    });

    throw error;
  }
};

const getUserOrders = async (userId: string) => {
  return await Order.find({ userId })
    .populate("batchId", "image farmName harvestDate")
    .sort({ createdAt: -1 });
};

const getAllOrders = async (query: OrderQuery = {}) => {
  const { search, status, paymentStatus } = query;

  const filter: Record<string, unknown> = {};

  if (status && status !== "all") {
    filter.status = status;
  }

  if (paymentStatus && paymentStatus !== "all") {
    filter.paymentStatus = paymentStatus;
  }

  if (search) {
    filter.$or = [
      { userName: { $regex: search, $options: "i" } },
      { userEmail: { $regex: search, $options: "i" } },
      { batchTitle: { $regex: search, $options: "i" } },
      { cropName: { $regex: search, $options: "i" } },
      { tranId: { $regex: search, $options: "i" } },
    ];
  }

  return await Order.find(filter).sort({ createdAt: -1 });
};

const updateOrderStatus = async (id: string, status: string) => {
  const allowedStatuses = [
    "pending",
    "confirmed",
    "dispatched",
    "delivered",
    "cancelled",
    "failed",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid order status");
  }

  return await Order.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );
};

const getOrderById = async (id: string) => {
  return await Order.findById(id);
};

export const orderService = {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
};
