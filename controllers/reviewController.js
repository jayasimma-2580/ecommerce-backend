import Review from "../models/Review.js";
import Product from "../models/Product.js";

const updateProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });

  const avgRating =
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length || 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avgRating,
    numReviews: reviews.length,
  });
};

export const addOrUpdateReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;

    let review = await Review.findOne({
      product: productId,
      user: req.user._id,
    });

    if (review) {
      review.rating = rating;
      review.comment = comment;
      await review.save();
    } else {
      review = await Review.create({
        product: productId,
        user: req.user._id,
        rating,
        comment,
      });
    }

    await updateProductRating(productId);

    res.status(200).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.user.toString() !== req.user._id.toString() &&
        req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    await review.deleteOne();
    await updateProductRating(review.product);

    res.status(200).json({ success: true, message: "Review removed" });
  } catch (error) {
    next(error);
  }
};

export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name")
      .sort("-createdAt");

    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};
