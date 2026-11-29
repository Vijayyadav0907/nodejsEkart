import { searchProducts } from "../services/productSearchServieces.js";

const beginCheckout = async () => ({ action: "checkout" });

export const availableFunctions = {
    search_products: searchProducts,
    begin_checkout: beginCheckout
};

export const tools = [
    {
        type: "function",
        function: {
            name: "search_products",

            description: "Search eKart products by name, description, category, brand, or maximum price. Use this tool before making product recommendations.",

            parameters: {
                type: "object",

                properties: {
                    query: {
                        type: "string",
                        description: "Optional product name, description, category, or brand to search for."
                    },

                    maxPrice: {
                        type: ["number", "null"],
                        description: "Optional maximum product price in rupees."
                    }
                }
            }
        }
    },
    {
        type: "function",
        function: {
            name: "begin_checkout",
            description: "Signal the website to show a button that takes the customer to its existing checkout page. Use only when the customer explicitly asks to proceed to checkout. This does not place an order or start payment.",
            parameters: {
                type: "object",
                properties: {}
            }
        }
    }
];