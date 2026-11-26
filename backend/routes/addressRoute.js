import express from "express";
import { isAdmin, isAuthenticated } from "../middlewares/isAuthenticated.js";
import { addAddress, deleteAddress, getAddresses, getAllAddresses, updateAddress } from "../controllers/addressController.js";

const router = express.Router();
router.use(isAuthenticated);
router.get("/", getAddresses);
router.get("/admin", isAdmin, getAllAddresses);
router.post("/", addAddress);
router.put("/:addressId", updateAddress);
router.delete("/:addressId", deleteAddress);
export default router;
