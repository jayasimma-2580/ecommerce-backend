import express from "express";
import { createProduct, updateProduct, deleteProduct, getProduct, getProducts, } from "../controllers/productController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public product listing & details
router.get("/", getProducts);
router.get("/:id", getProduct);

// Admin product management
router.post("/", protect, authorizeRoles("admin"), upload.array("images", 5), createProduct);

router.put("/:id", protect, authorizeRoles("admin"), upload.array("images", 5), updateProduct);

router.delete("/:id", protect, authorizeRoles("admin"), deleteProduct);

export default router;
