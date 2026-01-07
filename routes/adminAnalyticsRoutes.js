import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

import {
  getAdminOverview,
  getMonthlySales,
  getTopProducts,
  getLowStockProducts,
  getRecentOrders,
} from "../controllers/adminAnalyticsController.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/overview", getAdminOverview);
router.get("/sales/monthly", getMonthlySales);
router.get("/top-products", getTopProducts);
router.get("/low-stock", getLowStockProducts);
router.get("/recent-orders", getRecentOrders);

export default router;
