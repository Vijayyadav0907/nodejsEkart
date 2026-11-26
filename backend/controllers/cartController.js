import mongoose from "mongoose";
import Cart from "../models/CartModel.js";
import { Product } from "../models/ProductModel.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const getPopulatedCart = (userId) => Cart.findOne({ userId }).populate("items.productId");

export const getCart = async (req, res) => {
    try {
        const cart = await getPopulatedCart(req.id);
        return res.status(200).json({ success: true, cart: cart || { userId: req.id, items: [] } });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const addToCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const quantity = Number(req.body.quantity ?? 1);

        if (!isValidId(productId) || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ success: false, message: "A valid product id and quantity are required" });
        }

        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });

        const cart = await Cart.findOneAndUpdate(
            { userId: req.id },
            { $setOnInsert: { userId: req.id } },
            { new: true, upsert: true }
        );
        const item = cart.items.find((entry) => entry.productId.toString() === productId);

        if (item) item.quantity += quantity;
        else cart.items.push({ productId, quantity });
        await cart.save();

        return res.status(200).json({ success: true, message: "Product added to cart", cart: await getPopulatedCart(req.id) });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const updateCartItem = async (req, res) => {
    try {
        const { productId } = req.params;
        const quantity = Number(req.body.quantity);
        if (!isValidId(productId) || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ success: false, message: "A valid product id and quantity are required" });
        }

        const cart = await Cart.findOne({ userId: req.id });
        const item = cart?.items.find((entry) => entry.productId.toString() === productId);
        if (!item) return res.status(404).json({ success: false, message: "Cart item not found" });

        item.quantity = quantity;
        await cart.save();
        return res.status(200).json({ success: true, message: "Cart updated", cart: await getPopulatedCart(req.id) });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;
        if (!isValidId(productId)) return res.status(400).json({ success: false, message: "Invalid product id" });

        const cart = await Cart.findOneAndUpdate(
            { userId: req.id },
            { $pull: { items: { productId } } },
            { new: true }
        );
        if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

        return res.status(200).json({ success: true, message: "Item removed from cart", cart: await getPopulatedCart(req.id) });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
