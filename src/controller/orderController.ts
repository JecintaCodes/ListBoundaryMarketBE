import { Request, Response } from "express";
import orderModel from "../models/orderModel.js";
import axios from "axios";
import Order from "../models/orderModel.js";
import paymentsModel from "../models/paymentsModel.js";


export const createFinalOrder = async (req: Request, res: Response) => {
  try {
    const { userId, items, subTotal } = req.body;

    // 1. Minimum check (₦3000)
    if (subTotal < 3000) {
      return res.status(400).json({
        success: false,
        message: "Orders must be at least ₦3,000.",
      });
    }

    // 2. Define your Platform Fee (e.g., ₦500 flat fee or 5%)
    const platformFee = 500;
    const grandTotal = subTotal + platformFee;

    // 3. Create the Order in "draft" or "pending" status
    const newOrder = await Order.create({
      user: userId,
      items,
      subTotal,
      platformFee,
      grandTotal,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Order initiated successfully",
      data: newOrder,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Step 1: Initialize Order (From the List)
export const createOrder = async (req: Request, res: Response) => {
  try {
    const { userId, items, subTotal } = req.body;

    // Platform fee logic (e.g., ₦500 flat fee)
    const platformFee = 500;
    const grandTotal = subTotal + platformFee;

    const newOrder = await Order.create({
      user: userId,
      items,
      subTotal,
      platformFee,
      grandTotal,
      status: "pending", // Waiting for payment
    });

    res.status(201).json({ success: true, data: newOrder });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMarketMasterList = async (req: Request, res: Response) => {
  try {
    const orders = await orderModel.find({ status: "paid" });

    const masterList: Record<string, number> = {};

    orders.forEach((order) => {
      order.items.forEach((item) => {
        if (masterList[item.name]) {
          masterList[item.name] += item.quantity;
        } else {
          masterList[item.name] = item.quantity;
        }
      });
    });

    res.status(200).json({ success: true, data: masterList });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
export const getMarketLists = async (req: Request, res: Response) => {
  try {
    const lists = await orderModel
      .find({ status: "pending" })
      .populate("user", "fullName email") // Grabs the name/email from the User collection
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: lists.length,
      data: lists,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper to initialize Paystack
const initializePaystack = async (
  email: string,
  amount: number,
  orderId: string,
) => {
  const response = await axios.post(
    "https://api.paystack.co/transaction/initialize",
    {
      email,
      amount: amount * 100, // Paystack works in kobo (₦1 = 100 kobo)
      reference: orderId, // We use the Order ID as the reference
      callback_url: "https://yourfrontend.com/verify-payment",
    },
    {
      headers: {
        // Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        Authorization: `Bearer sk_test_bcd34d924cd5d71cf61abcab25ae8ed2732215df`,
        "Content-Type": "application/json",
      },
    },
  );
  return response.data;
};

// @desc    Proceed to Payment
export const payForOrder = async (req: Request, res: Response) => {
  try {
    const { orderId, email, userId } = req.body;
    const order = await Order.findById(orderId);

    if (!order) return res.status(404).json({ message: "Order not found" });

    // 1. Initialize Paystack
    const paymentData = await initializePaystack(
      email,
      order.grandTotal,
      orderId,
    );

    const { authorization_url, reference } = paymentData.data;

    // 2. SAVE TO YOUR DATABASE IMMEDIATELY
    // This way, even if the user closes their browser, you have the record
    await paymentData.create({
      orderId: order._id,
      userId: userId,
      reference: reference, // We save it here!
      amount: order.grandTotal,
      status: "initiated",
    });

    res.status(200).json({
      success: true,
      authorization_url,
      reference,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
// @desc    Verify Payment using the Reference ID
// @route   GET /api/v1/orders/verify/:reference
export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { reference } = req.params;

    // 1. Call Paystack API to verify the transaction
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      },
    );

    const { status, amount, metadata, channel } = response.data.data;

    if (status === "success") {
      // 2. Find the payment record in your DB
      const paymentRecord = await paymentsModel.findOne({ reference });

      if (!paymentRecord) {
        return res
          .status(404)
          .json({ success: false, message: "Payment record not found" });
      }

      // 3. Prevent double processing
      if (paymentRecord.status === "success") {
        return res
          .status(200)
          .json({ success: true, message: "Payment already processed." });
      }

      // 4. UPDATE BOTH COLLECTIONS (Atomic update)
      // Update Payment Record
      paymentRecord.status = "success";
      paymentRecord.channel = channel;
      await paymentRecord.save();

      // Update Order Record
      await Order.findByIdAndUpdate(paymentRecord.orderId, {
        status: "paid",
      });

      return res.status(200).json({
        success: true,
        message: "Payment verified and Order updated to PAID",
        data: paymentRecord,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: `Transaction is ${status}. Please contact support if you were debited.`,
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all items from all PAID orders for the market shopper
// @route   GET /api/v1/orders/market-list

// @desc    Mark order as completed/delivered
// @route   PATCH /api/v1/orders/complete/:orderId
export const markOrderCompleted = async (req: Request, res: Response) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status: "completed" },
      { new: true },
    );

    res
      .status(200)
      .json({
        success: true,
        message: "Order marked as delivered!",
        data: order,
      });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/v1/orders/admin/all
export const getAllOrdersAdmin = async (req: Request, res: Response) => {
  try {
    const orders = await orderModel
      .find()
      .sort({ createdAt: -1 }) // Newest first
      .populate("userId", "name email"); // Assuming you'll have a user model later

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update Order Status
// @route   PATCH /api/v1/orders/:id/status
export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "pending",
      "paid",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status" });
    }

    const order = await orderModel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    );

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    res.status(200).json({
      success: true,
      message: `Order marked as ${status}`,
      data: order,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const myOrders = async (req: Request, res: Response) => {
  try {
    const myOrders = await orderModel
      .find({
        Options:"users",
      })
    res.status(200).json({
      success: true,
      count: myOrders.length,
      data: myOrders,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
// @desc    Get logged in user orders
// @route   GET /api/v1/orders/my-orders
export const getMyOrders = async (req: any, res: Response) => {
  try {
    // find orders where productOwner or userId matches the logged-in user
    // Using 'req.user._id' which comes from our 'protect' middleware
    const userId = req.user?._id;

    const lists = await orderModel.find({ user: userId });
    // ... rest of code
    res.status(200).json({
      success: true,
      count: lists.length,
      data: lists,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
