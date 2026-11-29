import { Product } from "../models/ProductModel.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchProducts = async ({ query = "", maxPrice } = {}) => {
    if (typeof query !== "string") {
        throw new TypeError("Product search query must be a string");
    }

    const normalizedQuery = query.trim();
    const filters = [];

    if (normalizedQuery) {
        const searchRegex = new RegExp(escapeRegex(normalizedQuery.slice(0, 100)), "i");
        filters.push({
            $or: [
                { productName: searchRegex },
                { productDesc: searchRegex },
                { category: searchRegex },
                { brand: searchRegex }
            ]
        });
    }

    if (maxPrice !== undefined && maxPrice !== null) {
        if (typeof maxPrice !== "number" || !Number.isFinite(maxPrice) || maxPrice < 0) {
            throw new TypeError("Maximum price must be a non-negative number");
        }
        filters.push({ productPrice: { $lte: maxPrice } });
    }

    return Product.find(filters.length ? { $and: filters } : {})
        .select("productName productDesc productPrice category brand productImg.url")
        .sort({ productPrice: 1, productName: 1 })
        .limit(8)
        .lean();
};
