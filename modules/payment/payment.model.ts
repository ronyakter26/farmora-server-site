
import mongoose, { Schema, Document } from "mongoose";

export interface IPayment extends Document {
  orderId: mongoose.Types.ObjectId;
  userId: string;
  userEmail: string;
  tranId: string;
  amount: number;
  currency: "BDT";
  status: "pending" | "success" | "failed" | "cancelled";
  paymentMethod: string;
  bankTransactionId?: string;
  paidAt?: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    tranId: {
      type: String,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 10,
    },
    currency: {
      type: String,
      enum: ["BDT"],
      required: true,
      default: "BDT",
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "cancelled"],
      default: "pending",
      required: true,
      index: true,
    },
    paymentMethod: {
      type: String,
      required: true,
      default: "SSLCommerz",
    },
    bankTransactionId: {
      type: String,
      trim: true,
    },
    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;
