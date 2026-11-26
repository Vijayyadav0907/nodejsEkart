import express from "express";

import{isAdmin, isAuthenticated} from "../middlewares/isAuthenticated.js"
import { addProduct, deleteProduct, getAllProducts, getProductById, updateProduct } from "../controllers/productController.js";
import {multipleUpload} from "../middlewares/multer.js";

const router = express.Router();

router.post("/addProducts", isAuthenticated, isAdmin, multipleUpload, addProduct);
router.get("/getProducts", getAllProducts); 
router.get("/:productId", getProductById);
router.put("/:productId", isAuthenticated, isAdmin, multipleUpload, updateProduct);
router.delete("/:productId", isAuthenticated, isAdmin, deleteProduct);

export default router;
