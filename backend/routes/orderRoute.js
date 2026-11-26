import express from "express";
import { isAdmin, isAuthenticated } from "../middlewares/isAuthenticated.js";
import { createOrder, getAllOrders, getMyOrders, getOrderStats, verifyPayment, markPaymentFailed, getAnalytics } from "../controllers/orderController.js";

const router = express.Router();
router.post("/", isAuthenticated, createOrder);
router.get("/mine", isAuthenticated, getMyOrders);
router.post("/verify", isAuthenticated, verifyPayment);
router.post("/payment-failed", isAuthenticated, markPaymentFailed);
router.get("/admin", isAuthenticated, isAdmin, getAllOrders);
router.get("/stats", isAuthenticated, isAdmin, getOrderStats);
router.get("/analytics", isAuthenticated, isAdmin, getAnalytics);
export default router;
