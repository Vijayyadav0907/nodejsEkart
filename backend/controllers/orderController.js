import mongoose from "mongoose";
import crypto from "crypto";
import Address from "../models/AddressModel.js";
import Cart from "../models/CartModel.js";
import Order from "../models/OrderModel.js";
import User from "../models/UserModel.js";
import { Product } from "../models/ProductModel.js";
import razorpayInstance, { hasRazorpayCredentials } from "../config/razorpay.js";

export const createOrder = async (req, res) => {
    try {
        if (!hasRazorpayCredentials) {
            return res.status(503).json({
                success: false,
                message: "Razorpay is not configured. Set RAZORPAY_KEY_ID to a valid rzp_test_ or rzp_live_ key and set RAZORPAY_KEY_SECRET.",
            });
        }
        const { addressId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "A valid delivery address is required",
            });
        }

        const [cart, address] = await Promise.all([
            Cart.findOne({ userId: req.id }).populate("items.productId"),
            Address.findOne({
                _id: addressId,
                userId: req.id,
            }),
        ]);

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Delivery address not found",
            });
        }

        if (!cart?.items?.length) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty",
            });
        }

        const items = cart.items
            .filter((item) => item.productId)
            .map((item) => ({
                productId: item.productId._id,
                productName: item.productId.productName,
                productImage: item.productId.productImg?.[0]?.url || "",
                quantity: item.quantity,
                price: item.productId.productPrice,
            }));

        const totalAmount = items.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const razorpayOrder = await razorpayInstance.orders.create({
            amount: Math.round(totalAmount * 100),
            currency: "INR",
            receipt: `receipt_${req.id}_${Date.now()}`,
            notes: {
                userId: req.id.toString(),
                addressId: address._id.toString(),
            },
        });

        const order = await Order.create({
            userId: req.id,
            items,
            totalAmount,
            razorpayOrderId: razorpayOrder.id,
            deliveryAddress: {
                label: address.label,
                fullName: address.fullName,
                phoneNo: address.phoneNo,
                address: address.address,
                city: address.city,
                zipCode: address.zipCode,
            },
            
        });

        return res.status(201).json({
            success: true,
            message: "Payment required to complete your order",
            order,
            razorpay: {
                orderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                keyId: process.env.RAZORPAY_KEY_ID,
            },
        });
    } catch (error) {
        const razorpayError = error?.error?.description || error?.description || error.message;
        console.error("Create order failed:", razorpayError);
        return res.status(500).json({
            success: false,
            message: razorpayError,
        });
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.id })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, message: "Payment verification details are required" });
        }
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");
        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ success: false, message: "Invalid payment signature" });
        }
        const order = await Order.findOneAndUpdate(
            { razorpayOrderId: razorpay_order_id, userId: req.id },
            { $set: { razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, paymentStatus: "paid", status: "placed" } },
            { new: true }
        );
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });
        await Cart.findOneAndUpdate({ userId: req.id }, { $set: { items: [] } });
        return res.status(200).json({ success: true, message: "Payment verified and order placed", order });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const markPaymentFailed = async (req, res) => {
    try {
        const order = await Order.findOneAndUpdate(
            { razorpayOrderId: req.body.razorpayOrderId, userId: req.id },
            { $set: { paymentStatus: "failed" } },
            { new: true }
        );
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });
        return res.status(200).json({ success: true, order });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllOrders = async (_, res) => {
    try {
        const orders = await Order.find()
            .populate("userId", "firstName lastName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getOrderStats = async (_, res) => {
    try {
        const [summary, orderCount, customerCount] = await Promise.all([
            Order.aggregate([
                {
                    $match: {
                        paymentStatus: "paid",
                        status: { $ne: "cancelled" },
                    },
                },
                {
                    $group: {
                        _id: null,
                        sales: { $sum: "$totalAmount" },
                    },
                },
            ]),
            Order.countDocuments(),
            User.countDocuments({ role: "user" }),
        ]);

        return res.status(200).json({
            success: true,
            stats: {
                sales: summary[0]?.sales || 0,
                orders: orderCount,
                customers: customerCount,
                products: await Product.countDocuments(),
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getAnalytics = async (_, res) => {
    try {
        const match = { paymentStatus: "paid", status: { $ne: "cancelled" } };
        const [dailySales, categorySales, paymentSummary] = await Promise.all([
            Order.aggregate([
                { $match: match },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, sales: { $sum: "$totalAmount" }, orders: { $sum: 1 } } },
                { $sort: { _id: 1 } },
            ]),
            Order.aggregate([
                { $match: match }, { $unwind: "$items" },
                { $lookup: { from: "products", localField: "items.productId", foreignField: "_id", as: "product" } },
                { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
                { $group: { _id: { $ifNull: ["$product.category", "Other"] }, quantity: { $sum: "$items.quantity" }, sales: { $sum: { $multiply: ["$items.price", "$items.quantity"] } } } },
                { $sort: { sales: -1 } },
            ]),
            Order.aggregate([{ $group: { _id: "$paymentStatus", count: { $sum: 1 }, amount: { $sum: "$totalAmount" } } }]),
        ]);
        return res.status(200).json({ success: true, analytics: { dailySales, categorySales, paymentSummary } });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
