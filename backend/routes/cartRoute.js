import express from "express";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";
import { addToCart, getCart, removeFromCart, updateCartItem } from "../controllers/cartController.js";

const router = express.Router();

router.use(isAuthenticated);
router.get("/", getCart);
router.post("/", addToCart);
router.put("/:productId", updateCartItem);
router.delete("/:productId", removeFromCart);

export default router;
