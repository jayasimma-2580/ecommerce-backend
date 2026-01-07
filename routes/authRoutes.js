import express from "express";
import { register, login, logout, getMe } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

//protected
router.get("/me", protect, getMe);


export default router;
