import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

import {
  getMyProfile,
  updateMyProfile,
  changePassword,
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  getUserOrders,
  updateUserOrderStatus,
} from "../controllers/userController.js";

const router = express.Router();

// User self-profile routes
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);
router.put("/change-password", protect, changePassword);

// Admin routes
router.get("/", protect, authorizeRoles("admin"), getAllUsers);
router.get("/:id", protect, authorizeRoles("admin"), getUserById);
router.put("/:id", protect, authorizeRoles("admin"), updateUserRole);
router.delete("/:id", protect, authorizeRoles("admin"), deleteUser);

//Admin routes for orders per user
router.get("/:id/orders", protect, authorizeRoles("admin"), getUserOrders);
router.put("/:userId/orders/:orderId",protect,authorizeRoles("admin"),updateUserOrderStatus);

export default router;
