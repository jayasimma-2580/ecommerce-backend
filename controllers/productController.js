import Product from "../models/Product.js";
import Category from "../models/Category.js";
import slugify from "slugify";

export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category: categoryId, stock = 0 } = req.body;

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(400).json({ message: "Invalid category" });
    }

    const images = (req.files || []).map((file) => ({
      url: `/uploads/${file.filename}`,
      alt: file.originalname,
    }));

    const product = await Product.create({
      name,
      slug: slugify(name, { lower: true }),
      description,
      price,
      category: categoryId,
      images,
      stock,
      createdBy: req.user ? req.user._id : undefined,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateFields = { ...req.body };

    if (updateFields.name) {
      updateFields.slug = slugify(updateFields.name, { lower: true });
    }

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => ({
        url: `/uploads/${file.filename}`,
        alt: file.originalname,
      }));

      updateFields.$push = { images: { $each: newImages } };
    }

    const updated = await Product.findByIdAndUpdate(id, updateFields, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });

    res.status(200).json({ success: true, message: "Product deleted" });
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("category", "name");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

/**
 * Get products list (public) with search, filter, sort, pagination
 * Query parameters:
 *  - q: search text
 *  - category: categoryId
 *  - minPrice, maxPrice
 *  - sort: price_asc | price_desc | newest
 *  - page, limit
 */
export const getProducts = async (req, res, next) => {
  try {
    const { q, category, minPrice, maxPrice, sort, page = 1, limit = 12, } = req.query;

    const filter = {};

    if (q) {
      filter.$text = { $search: q };
    }

    if (category) {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let query = Product.find(filter).populate("category", "name");

    // Sorting
    if (sort === "price_asc") query = query.sort({ price: 1 });
    else if (sort === "price_desc") query = query.sort({ price: -1 });
    else query = query.sort({ createdAt: -1 }); // newest

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);

    query = query.skip(skip).limit(Number(limit));

    const products = await query.exec();

    res.status(200).json({
      success: true,
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
      data: products,
    });
  } catch (error) {
    next(error);
  }
};
