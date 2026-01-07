import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} from "../controllers/wishlistController.js";

const router = express.Router();

router.get("/", protect, getWishlist);
router.post("/", protect, addToWishlist);
router.delete("/item/:productId", protect, removeFromWishlist);
router.delete("/", protect, clearWishlist);

export default router;
