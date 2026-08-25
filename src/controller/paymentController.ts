import { Request, Response } from 'express';
import axios from 'axios';
import orderModel from '../models/orderModel.js';
import paymentsModel from '../models/paymentsModel.js'; // This works

export const initializePaystackPayment = async (req: Request, res: Response) => {
    try {
        const { orderId, email } = req.body;
        const order = await orderModel.findById(orderId);

        if (!order || order.totalAmount < 5000) {
            return res.status(400).json({ message: "Invalid order or amount below ₦5,000" });
        }

        // 1. Call Paystack API
        const response = await axios.post(
            'https://api.paystack.co/transaction/initialize',
            {
                email,
                amount: order.totalAmount * 100, // Convert to Kobo
                reference: `ORD_${orderId}_${Date.now()}`,
                callback_url: `${process.env.FRONTEND_URL}/verify-payment`
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // 2. Save Pending Payment
        await paymentsModel.create({
            order: orderId,
            user: order.user,
            reference: response.data.data.reference,
            amount: order.totalAmount,
            status: 'pending'
        });

        res.status(200).json(response.data);
    } catch (error) {
        res.status(500).json({ message: "Payment initialization failed", error });
    }
};