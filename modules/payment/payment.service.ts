
import Payment from "./payment.model.js";
import Order from "../order/order.model.js";

const getGatewayUrls = () => {
  const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

  return {
    session: isLive
      ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
      : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php",
    validation: isLive
      ? "https://securepay.sslcommerz.com/validator/api/validationserverAPI.php"
      : "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php",
    transaction: isLive
      ? "https://securepay.sslcommerz.com/validator/api/merchantTransIDvalidationAPI.php"
      : "https://sandbox.sslcommerz.com/validator/api/merchantTransIDvalidationAPI.php",
  };
};

const getCredentials = () => {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePassword) {
    throw new Error("SSLCommerz credentials are missing");
  }

  return { storeId, storePassword };
};

// Create SSLCommerz payment session
const createPayment = async (orderId: string, userId: string) => {
  const order = await Order.findOne({ _id: orderId, userId });

  if (!order) throw new Error("Order not found");

  if (order.paymentStatus === "paid") {
    throw new Error("This order has already been paid");
  }

  if (["cancelled", "failed"].includes(order.status)) {
    throw new Error("Payment is not allowed for this order");
  }

  if (order.totalAmount < 10) {
    throw new Error("SSLCommerz minimum payment amount is 10 BDT");
  }

  const existingPayment = await Payment.findOne({
    orderId: order._id,
    status: "pending",
  });

  if (existingPayment) {
    throw new Error(
      "A payment is already pending. Complete or cancel the previous payment first."
    );
  }

  const { storeId, storePassword } = getCredentials();
  const urls = getGatewayUrls();

  const backendUrl =
    process.env.BACKEND_URL || "http://localhost:5000";

  const frontendUrl =
    process.env.FRONTEND_URL || "http://localhost:3000";

  const tranId = `FMP-${Date.now()}-${Math.floor(
    Math.random() * 10000
  )}`;

  const payment = await Payment.create({
    orderId: order._id,
    userId: order.userId,
    userEmail: order.userEmail,
    tranId,
    amount: order.totalAmount,
    currency: "BDT",
    status: "pending",
    paymentMethod: "SSLCommerz",
  });

  try {
    const formData = new URLSearchParams({
      store_id: storeId,
      store_passwd: storePassword,
      total_amount: String(order.totalAmount),
      currency: "BDT",
      tran_id: tranId,

      success_url: `${backendUrl}/api/payments/success`,
      fail_url: `${backendUrl}/api/payments/fail`,
      cancel_url: `${backendUrl}/api/payments/cancel`,
      ipn_url: `${backendUrl}/api/payments/ipn`,

      cus_name: order.userName,
      cus_email: order.userEmail,
      cus_add1: order.deliveryAddress,
      cus_city: "Chattogram",
      cus_postcode: "4000",
      cus_country: "Bangladesh",
      cus_phone: order.phone,

      shipping_method: "NO",
      product_name: order.batchTitle,
      product_category: "Agriculture",
      product_profile: "general",

      value_a: String(payment._id),
      value_b: String(order._id),
    });

    const response = await fetch(urls.session, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error("SSLCommerz connection failed");
    }

    const data = await response.json();

    if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
      throw new Error(
        data.failedreason || "Failed to initialize payment"
      );
    }

    return {
      payment,
      gatewayPageURL: data.GatewayPageURL,
    };
  } catch (error) {
    payment.status = "failed";
    await payment.save();
    throw error;
  }
};

// Validate successful payment directly with SSLCommerz
const validateAndCompletePayment = async (valId: string) => {
  if (!valId) {
    throw new Error("Validation ID is missing");
  }

  const { storeId, storePassword } = getCredentials();
  const urls = getGatewayUrls();

  const validationUrl = new URL(urls.validation);

  validationUrl.searchParams.set("val_id", valId);
  validationUrl.searchParams.set("store_id", storeId);
  validationUrl.searchParams.set("store_passwd", storePassword);
  validationUrl.searchParams.set("format", "json");

  const response = await fetch(validationUrl.toString());

  if (!response.ok) {
    throw new Error("SSLCommerz validation request failed");
  }

  const data = await response.json();

  if (!["VALID", "VALIDATED"].includes(data.status)) {
    throw new Error("SSLCommerz payment is not valid");
  }

  const payment = await Payment.findOne({
    tranId: data.tran_id,
  });

  if (!payment) {
    throw new Error("Payment record not found");
  }

  // Idempotency: do not process an already completed payment again
  if (payment.status === "success") {
    return payment;
  }

  const amountMatches =
    Math.abs(Number(data.amount) - payment.amount) < 0.01;

  const currencyMatches =
    data.currency_type === payment.currency;

  const transactionMatches =
    data.tran_id === payment.tranId;

  const paymentIdMatches =
    String(data.value_a || "") === String(payment._id);

  const orderIdMatches =
    String(data.value_b || "") === String(payment.orderId);

  if (
    !amountMatches ||
    !currencyMatches ||
    !transactionMatches ||
    !paymentIdMatches ||
    !orderIdMatches
  ) {
    throw new Error("Payment information does not match");
  }

  const order = await Order.findById(payment.orderId);

  if (!order) {
    throw new Error("Related order not found");
  }

  if (order.paymentStatus === "paid") {
    throw new Error("This order has already been paid");
  }

  payment.status = "success";
  payment.bankTransactionId = data.bank_tran_id || undefined;
  payment.paidAt = new Date();

  await payment.save();

  order.paymentStatus = "paid";
  await order.save();

  return payment;
};

// Verify failed/cancelled transactions with SSLCommerz
const updatePaymentStatus = async (
  tranId: string,
  requestedStatus: "failed" | "cancelled"
) => {
  if (!tranId) {
    throw new Error("Transaction ID is required");
  }

  const payment = await Payment.findOne({ tranId });

  if (!payment) {
    throw new Error("Payment record not found");
  }

  if (payment.status === "success") {
    throw new Error("A successful payment cannot be changed");
  }

  if (payment.status === "failed" || payment.status === "cancelled") {
    return payment;
  }

  const { storeId, storePassword } = getCredentials();
  const urls = getGatewayUrls();

  const queryUrl = new URL(urls.transaction);

  queryUrl.searchParams.set("tran_id", tranId);
  queryUrl.searchParams.set("store_id", storeId);
  queryUrl.searchParams.set("store_passwd", storePassword);
  queryUrl.searchParams.set("format", "json");

  const response = await fetch(queryUrl.toString());

  if (!response.ok) {
    throw new Error("SSLCommerz transaction query failed");
  }

  const data = await response.json();

  if (data.APIConnect !== "DONE") {
    throw new Error("Could not verify SSLCommerz transaction");
  }

  const transactions = Array.isArray(data.element)
    ? data.element
    : [];

  const verifiedTransaction = transactions.find(
    (item: { tran_id?: string }) => item.tran_id === tranId
  );

  if (!verifiedTransaction) {
    throw new Error("Verified transaction not found");
  }

  if (
    ["VALID", "VALIDATED"].includes(verifiedTransaction.status)
  ) {
    throw new Error("Transaction was successful and cannot be marked failed");
  }

  if (verifiedTransaction.status !== "FAILED") {
    throw new Error("Transaction is not confirmed as failed yet");
  }

  payment.status = requestedStatus;
  await payment.save();

  return payment;
};

const getMyPayments = async (userId: string) => {
  return await Payment.find({ userId })
    .populate("orderId")
    .sort({ createdAt: -1 });
};

const getPaymentById = async (id: string) => {
  return await Payment.findById(id).populate("orderId");
};

const getAllPayments = async () => {
  return await Payment.find()
    .populate("orderId")
    .sort({ createdAt: -1 });
};

export const paymentService = {
  createPayment,
  validateAndCompletePayment,
  updatePaymentStatus,
  getMyPayments,
  getPaymentById,
  getAllPayments,
};
