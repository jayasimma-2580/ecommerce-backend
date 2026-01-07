import User from "../models/User.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";


export const getAdminOverview = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    const totalRevenueAgg = await Order.aggregate([
      { $match: { orderStatus: "Delivered" } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);

    const totalRevenue = totalRevenueAgg[0]?.total || 0;

    res.status(200).json({
      success: true,
      overview: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Get monthly sales for delivered orders
export const getMonthlySales = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      { $match: { orderStatus: "Delivered" } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalSales: { $sum: "$totalPrice" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    res.status(200).json({ success: true, monthlySales: data });
  } catch (err) {
    next(err);
  }
};

// Get top 10 selling products
export const getTopProducts = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      { $unwind: "$orderItems" },
      {
        $group: {
          _id: "$orderItems.product",
          totalSold: { $sum: "$orderItems.quantity" },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Get products with low stock (<=5)
export const getLowStockProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ stock: { $lte: 5 } }).select(
      "name stock"
    );

    res.status(200).json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

// Get 10 most recent orders
export const getRecentOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("user", "name");

    res.status(200).json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};
