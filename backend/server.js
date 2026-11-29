import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoute.js";
import productRoutes from "./routes/productRoute.js";
import cartRoutes from "./routes/cartRoute.js";
import addressRoutes from "./routes/addressRoute.js";
import orderRoutes from "./routes/orderRoute.js";
import cors from "cors";
import aiRoutes from "./routes/airoute.js";

await connectDB();

dotenv.config();




const app = express();

const PORT = process.env.PORT || 5000;  

app.use(express.json());

app.use(express.json({ limit: "5mb" }));
app.use(cors(
  {
    origin: ["http://localhost:5173", "https://e-kart-beryl-zeta.vercel.app"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }
));
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/addresses", addressRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/ai", aiRoutes);





app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));




