import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { Product } from "../models/ProductModel.js";
import User from "../models/UserModel.js";

const productsToSeed = [
    {
        productName: "Wireless Earbuds",
        productDesc: "Compact wireless earbuds with clear sound, a comfortable fit, and a pocket-sized charging case.",
        productPrice: 2499,
        category: "Electronics",
        brand: "SoundNest"
    },
    {
        productName: "Portable Bluetooth Speaker",
        productDesc: "A lightweight portable speaker for music at home, outdoors, or on the go.",
        productPrice: 1799,
        category: "Electronics",
        brand: "SoundNest"
    },
    {
        productName: "USB-C Fast Charger 30W",
        productDesc: "A compact 30W USB-C wall charger for compatible phones, tablets, and accessories.",
        productPrice: 899,
        category: "Electronics",
        brand: "VoltCraft"
    },
    {
        productName: "Compact Mechanical Keyboard",
        productDesc: "A space-saving mechanical keyboard with tactile keys for everyday work and gaming.",
        productPrice: 3499,
        category: "Accessories",
        brand: "KeyForge"
    },
    {
        productName: "Ergonomic Wireless Mouse",
        productDesc: "A comfortable wireless mouse with adjustable sensitivity for work or study.",
        productPrice: 1299,
        category: "Accessories",
        brand: "KeyForge"
    },
    {
        productName: "Stainless Steel Water Bottle",
        productDesc: "A reusable 750 ml stainless steel bottle designed for daily commutes and outdoor trips.",
        productPrice: 699,
        category: "Home & Kitchen",
        brand: "TrailSip"
    },
    {
        productName: "Insulated Travel Mug",
        productDesc: "A spill-resistant insulated mug that helps keep drinks warm while travelling.",
        productPrice: 799,
        category: "Home & Kitchen",
        brand: "TrailSip"
    },
    {
        productName: "Everyday Cotton T-Shirt",
        productDesc: "A soft cotton crew-neck T-shirt with a comfortable fit for everyday wear.",
        productPrice: 599,
        category: "Clothing",
        brand: "Everyday Co."
    },
    {
        productName: "Canvas Everyday Backpack",
        productDesc: "A durable canvas backpack with a roomy main compartment and practical front pocket.",
        productPrice: 1899,
        category: "Bags",
        brand: "Wayfarer"
    },
    {
        productName: "Adjustable LED Desk Lamp",
        productDesc: "An adjustable desk lamp with energy-efficient LED lighting for reading and focused work.",
        productPrice: 1599,
        category: "Home",
        brand: "BrightForm"
    },
    {
        productName: "Nonstick Frying Pan 26 cm",
        productDesc: "A versatile nonstick frying pan for everyday cooking and easy cleanup.",
        productPrice: 1199,
        category: "Kitchen",
        brand: "Cookwise"
    },
    {
        productName: "Desktop Organizer Tray",
        productDesc: "A compact organizer tray for keeping stationery and small desk essentials tidy.",
        productPrice: 499,
        category: "Home",
        brand: "TidySpace"
    }
];

const getProductKey = ({ productName, brand }) => `${productName}\u0000${brand}`;

const seedProducts = async () => {
    const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    if (!adminEmail) {
        throw new Error("Set SEED_ADMIN_EMAIL to the email address of an existing admin account");
    }

    await connectDB();

    try {
        const admin = await User.findOne({ email: adminEmail, role: "admin" }).select("_id").lean();
        if (!admin) {
            throw new Error(`No admin account found for ${adminEmail}`);
        }

        const existingProducts = await Product.find({
            userId: admin._id,
            $or: productsToSeed.map(({ productName, brand }) => ({ productName, brand }))
        }).select("productName brand").lean();
        const existingKeys = new Set(existingProducts.map(getProductKey));
        const newProducts = productsToSeed
            .filter((product) => !existingKeys.has(getProductKey(product)))
            .map((product) => ({
                ...product,
                userId: admin._id,
                productImg: []
            }));

        if (!newProducts.length) {
            console.log("All seed products already exist; nothing was inserted.");
            return;
        }

        await Product.insertMany(newProducts);
        console.log(`Inserted ${newProducts.length} of ${productsToSeed.length} seed products.`);
    } finally {
        await mongoose.disconnect();
    }
};

seedProducts().catch((error) => {
    console.error("Product seed failed:", error.message);
    process.exitCode = 1;
});
