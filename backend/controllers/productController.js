const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");

// @desc    Get products with search, filter, pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sort = "-createdAt",
    category,
    minPrice,
    maxPrice,
    rating,
    search,
    featured,
    brand,
  } = req.query;

  const filter = { isPublished: true };

  if (category) filter.category = category;
  if (brand) filter.brand = { $regex: brand, $options: "i" };
  if (featured === "true") filter.isFeatured = true;
  if (rating) filter.rating = { $gte: Number(rating) };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Get single product
// @route   GET /api/products/:idOrSlug
// @access  Public
const getProduct = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: idOrSlug }
    : { slug: idOrSlug };

  const product = await Product.findOne(query)
    .populate("category", "name slug")
    .populate("createdBy", "name");

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, product });
});

// @desc    Create product
// @route   POST /api/products
// @access  Admin+
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({
    ...req.body,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, product });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Admin+
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, product });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Admin+
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, message: "Product deleted" });
});

// @desc    Get related products (same category, exclude current, shuffle)
// @route   GET /api/products/:id/related
// @access  Public
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  // Same category, exclude the current product
  let related = await Product.find({
    category: product.category,
    _id: { $ne: product._id }, // strictly exclude current product
    isPublished: true,
  })
    .limit(8)
    .lean();

  // If not enough in same category, fill with other products
  if (related.length < 4) {
    const others = await Product.find({
      _id: { $ne: product._id },
      category: { $ne: product.category },
      isPublished: true,
    })
      .limit(8 - related.length)
      .lean();
    related = [...related, ...others];
  }

  // Shuffle so it doesn't always show the same order
  related.sort(() => Math.random() - 0.5);

  res.json({ success: true, products: related.slice(0, 6) });
});

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getRelatedProducts,
};
