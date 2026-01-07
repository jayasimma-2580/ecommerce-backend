import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";

const computePrices = (items) => {
  const itemsPrice = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const taxRate = 0.1; // e.g., 0.1 for 10% VAT (adjust)
  const shipping = itemsPrice > 1000 ? 0 : 50; // example: free shipping if >1000
  const taxPrice = Number((itemsPrice * taxRate).toFixed(2));
  const shippingPrice = Number(shipping.toFixed ? shipping : Number(shipping));
  const totalPrice = Number((itemsPrice + taxPrice + shippingPrice).toFixed(2));

  return { itemsPrice, taxPrice, shippingPrice, totalPrice };
};

export const createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const userId = req.user._id;
    let { orderItems, shippingInfo, paymentInfo } = req.body;

    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      const cart = await Cart.findOne({ user: userId });
      if (!cart || cart.items.length === 0) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: "Cart is empty" });
      }
      orderItems = cart.items.map((it) => ({
        product: it.product,
        name: it.name,
        price: it.price,
        quantity: it.quantity,
        image: it.image,
      }));
    }

    for (const item of orderItems) {
      const product = await Product.findById(item.product).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: `Product ${item.name} not found` });
      }
      if (product.stock < item.quantity) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          message: `Not enough stock for ${product.name}. Available: ${product.stock}`,
        });
      }
    }

    const { itemsPrice, taxPrice, shippingPrice, totalPrice } = computePrices(orderItems);

    for (const item of orderItems) {
      const product = await Product.findById(item.product).session(session);
      product.stock = product.stock - item.quantity;
      await product.save({ session });
    }

    const order = await Order.create(
      [
        {
          user: userId,
          orderItems,
          shippingInfo,
          paymentInfo,
          itemsPrice,
          taxPrice,
          shippingPrice,
          totalPrice,
          paidAt: paymentInfo && paymentInfo.method !== "COD" ? new Date() : undefined,
          orderStatus: paymentInfo && paymentInfo.method !== "COD" ? "Processing" : "Pending",
        },
      ],
      { session }
    );

    await Cart.findOneAndDelete({ user: userId }).session(session);

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ success: true, data: order[0] });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to view this order" });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};


export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);
    res.status(200).json({ success: true, meta: { totalOrders: orders.length, totalRevenue }, data: orders });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.orderStatus = status;

    if (status === "Delivered") {
      order.deliveredAt = new Date();
    }

    await order.save();
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
