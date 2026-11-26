import { Product } from "../models/ProductModel.js";
import mongoose from "mongoose";
import cloudinary from "../utils/cloudinary.js";
import getDataUri from "../utils/dataUri.js";

const parsePrice = (value) => {
    const normalizedValue = typeof value === "string"
        ? value.trim().replace(/^"(.*)"$/, "$1")
        : value;
    const parsedValue = Number(normalizedValue);

    return normalizedValue === "" || normalizedValue === null ||
        normalizedValue === undefined || !Number.isFinite(parsedValue)
        ? null
        : parsedValue;
};

const uploadProductImages = async (files = []) => {
    const productImg = [];

    for (const file of files) {
        const result = await cloudinary.uploader.upload(getDataUri(file), {
            folder: "products",
            resource_type: "image"
        });

        productImg.push({
            url: result.secure_url,
            public_id: result.public_id
        });
    }

    return productImg;
};

const deleteProductImages = async (productImg = []) => {
    const imageDeletes = productImg
        .filter((image) => image.public_id)
        .map((image) => cloudinary.uploader.destroy(image.public_id));

    // Image cleanup should not make an already completed database operation
    // look like it failed.
    await Promise.allSettled(imageDeletes);
};

const isValidProductId = (productId) => mongoose.Types.ObjectId.isValid(productId);


export const addProduct = async(req,res) =>{
    try{
        const { productName, productDesc, category, brand } = req.body;
        const userId = req.id;

        // FormData values are strings. Accept values accidentally sent as a
        // JSON string (for example, `"12"`) but always store a real number.
        const productPrice = parsePrice(req.body.productPrice);

        if(!productName || !productDesc || !category || !brand ||
            productPrice === null || productPrice < 0 || !userId){
            return res.status(400).json({
                success:false,
                message:"Product name, description, a valid price, category, brand, and an authenticated user are required"
            })
        }
       // Handle multiple images uploads

       const productImg = await uploadProductImages(req.files);

       const product = await Product.create({
        productName,
        productDesc,
        productPrice,
        category,
        brand,
        productImg,
        userId
       });
       return res.status(200).json({
        success:true,
        message:"Product added successfully",
        product
       })

    }catch(error){
        const statusCode = error.name === "ValidationError" || error.name === "CastError"
            ? 400
            : 500;
        return res.status(statusCode).json({
            success:false,
            message:error.message
        })
    }
}

export const updateProduct = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!isValidProductId(productId)) {
            return res.status(400).json({ success: false, message: "Invalid product id" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        const allowedFields = ["productName", "productDesc", "category", "brand"];
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                if (String(req.body[field]).trim() === "") {
                    return res.status(400).json({ success: false, message: `${field} cannot be empty` });
                }
                product[field] = req.body[field];
            }
        }

        if (req.body.productPrice !== undefined) {
            const productPrice = parsePrice(req.body.productPrice);
            if (productPrice === null || productPrice < 0) {
                return res.status(400).json({ success: false, message: "A valid non-negative price is required" });
            }
            product.productPrice = productPrice;
        }

        let oldProductImg = [];
        if (req.files && req.files.length > 0) {
            const newProductImg = await uploadProductImages(req.files);
            oldProductImg = product.productImg;
            product.productImg = newProductImg;
        }

        await product.save();
        if (oldProductImg.length > 0) {
            await deleteProductImages(oldProductImg);
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });
    } catch (error) {
        const statusCode = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        return res.status(statusCode).json({ success: false, message: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!isValidProductId(productId)) {
            return res.status(400).json({ success: false, message: "Invalid product id" });
        }

        const product = await Product.findByIdAndDelete(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        await deleteProductImages(product.productImg);

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


export const getAllProducts = async(req,res)=>{
    try{
        const products = await Product.find();
        if(!products){
            return res.status(404).json({
                success:false,
                message:"No products found",
                products:[]
            })
        }else{
            return res.status(200).json({
                success:true,
                products
            })
        }
    }catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

export const getProductById = async (req, res) => {
    try {
        const { productId } = req.params;
        if (!isValidProductId(productId)) {
            return res.status(400).json({ success: false, message: "Invalid product id" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        return res.status(200).json({ success: true, product });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
