import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

export const getWishlist = async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    "products"
  );

  res.status(200).json({
    success: true,
    data: wishlist || { user: req.user._id, products: [] },
  });
};

export const addToWishlist = async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: req.user._id,
      products: [productId],
    });
  } else {
    if (wishlist.products.includes(productId)) {
      return res
        .status(400)
        .json({ message: "Product already in wishlist" });
    }

    wishlist.products.push(productId);
    await wishlist.save();
  }

  res.status(200).json({
    success: true,
    data: wishlist,
  });
};

export const removeFromWishlist = async (req, res) => {
  const { productId } = req.params;

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    return res.status(404).json({ message: "Wishlist not found" });
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId
  );

  await wishlist.save();

  res.status(200).json({
    success: true,
    data: wishlist,
  });
};

export const clearWishlist = async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    return res.status(404).json({ message: "Wishlist not found" });
  }

  wishlist.products = [];
  await wishlist.save();

  res.status(200).json({
    success: true,
    message: "Wishlist cleared",
  });
};
