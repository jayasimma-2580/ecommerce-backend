import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  addOrUpdateReview,
  deleteReview,
  getProductReviews,
} from "../controllers/reviewController.js";

const router = express.Router();

router.get("/:productId", getProductReviews);
router.post("/", protect, addOrUpdateReview);
router.delete("/:id", protect, deleteReview);

export default router;
