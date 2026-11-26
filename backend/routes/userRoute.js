import express from "express";
import { register, reVerify, verify,login , logout, forgotPassword, verifyOtp, resetPassword, getAllUsers, getUserById, updateUser, updateProfile} from "../controllers/userController.js";
import { isAdmin, isAuthenticated } from "../middlewares/isAuthenticated.js";
import { singleUpload } from "../middlewares/multer.js";


const router = express.Router();

router.post("/register", register);
router.post("/verify", verify);
router.post("/reVerify", reVerify);
router.post("/login", login);
router.post("/logout", isAuthenticated, logout);
router.put("/profile", isAuthenticated, updateProfile);
router.post("/forgotPassword", forgotPassword);
router.post("/verify-otp/:email", verifyOtp);
router.post("/resetPassword/:email", resetPassword);
router.get("/allUsers",isAuthenticated, isAdmin, getAllUsers);
router.get("/user/:userId",getUserById);
router.put("/update/:id",isAuthenticated, singleUpload, updateUser);


export default router;
