import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const calculateTotal = (items = []) =>
  items.reduce((sum, it) => sum + it.price * it.quantity, 0);

export const getCart = async (req, res, next) => {
  try {
    const userId = req.user._id;

    let cart = await Cart.findOne({ user: userId }).populate(
      "items.product",
      "name price images stock"
    );

    if (!cart) {
      return res.status(200).json({
        success: true,
        data: { items: [], cartTotal: 0 },
      });
    }

    cart.cartTotal = calculateTotal(cart.items);
    await cart.save();

    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "productId is required" });
    }
    const qty = Math.max(1, parseInt(quantity, 10));

    const product = await Product.findById(productId).select(
      "name price images stock"
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.stock < qty) {
      return res
        .status(400)
        .json({ message: `Only ${product.stock} units available` });
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      const newItem = {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: qty,
        image: product.images && product.images[0] ? product.images[0].url : "",
      };
      cart = await Cart.create({
        user: userId,
        items: [newItem],
      });
      return res.status(201).json({ success: true, data: cart });
    }

    const existingIndex = cart.items.findIndex((it) =>
      it.product.equals(product._id)
    );

    if (existingIndex > -1) {
      const existingQty = cart.items[existingIndex].quantity;
      const newQty = existingQty + qty;
      if (product.stock < newQty) {
        return res
          .status(400)
          .json({ message: `Only ${product.stock} units available` });
      }
      cart.items[existingIndex].quantity = newQty;
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: qty,
        image: product.images && product.images[0] ? product.images[0].url : "",
      });
    }

    cart.cartTotal = calculateTotal(cart.items);
    await cart.save();

    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { productId, quantity } = req.body;

    if (!productId || quantity == null) {
      return res
        .status(400)
        .json({ message: "productId and quantity are required" });
    }

    const qty = Math.max(1, parseInt(quantity, 10));

    const product = await Product.findById(productId).select("stock price name images");
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.stock < qty) {
      return res
        .status(400)
        .json({ message: `Only ${product.stock} units available` });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex((it) => it.product.equals(product._id));
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Product not in cart" });
    }

    cart.items[itemIndex].quantity = qty;
    cart.cartTotal = calculateTotal(cart.items);
    await cart.save();

    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;
    if (!productId) {
      return res.status(400).json({ message: "productId is required" });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const newItems = cart.items.filter((it) => !it.product.equals(productId));
    cart.items = newItems;
    cart.cartTotal = calculateTotal(cart.items);
    await cart.save();

    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(200).json({ success: true, data: { items: [], cartTotal: 0 } });
    }

    cart.items = [];
    cart.cartTotal = 0;
    await cart.save();

    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};
