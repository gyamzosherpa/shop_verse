const express = require("express");
const asyncHandler = require("express-async-handler");
const {
  protect,
  adminOnly,
  superAdminOnly,
} = require("../middleware/authMiddleware");
const User = require("../models/User");

// ── Order Router ──────────────────────────────────────────────────────────
const orderRouter = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
} = require("../controllers/orderController");

orderRouter.post("/", protect, createOrder);
orderRouter.get("/myorders", protect, getMyOrders);
orderRouter.get("/:id", protect, getOrderById);
orderRouter.get("/", protect, adminOnly, getAllOrders);
orderRouter.put("/:id/status", protect, adminOnly, updateOrderStatus);

// ── Payment Router ────────────────────────────────────────────────────────
const paymentRouter = express.Router();
const {
  createPaymentIntent,
  stripeWebhook,
} = require("../controllers/paymentController");

paymentRouter.post("/create-intent", protect, createPaymentIntent);
paymentRouter.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook,
);

// ── adminRoutes.js ─────────────────────────────────────────────────────────
const adminRouter = express.Router();
const {
  getAnalytics,
  getUsers,
  createAdminUser,
  toggleUserStatus,
  deleteUser,
  changeUserRole,
} = require("../controllers/adminController");

adminRouter.get("/analytics", protect, superAdminOnly, getAnalytics);
adminRouter.get("/users", protect, superAdminOnly, getUsers);
adminRouter.post(
  "/users/create-admin",
  protect,
  superAdminOnly,
  createAdminUser,
);
adminRouter.put(
  "/users/:id/toggle-status",
  protect,
  superAdminOnly,
  toggleUserStatus,
);
adminRouter.put("/users/:id/role", protect, superAdminOnly, changeUserRole);
adminRouter.delete("/users/:id", protect, superAdminOnly, deleteUser);

// ── Category Router ───────────────────────────────────────────────────────
const catRouter = express.Router();
const { Category } = require("../models/index");

catRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const categories = await Category.find({ isActive: true }).lean();
    res.json({ success: true, categories });
  }),
);
catRouter.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const cat = await Category.create(req.body);
    res.status(201).json({ success: true, category: cat });
  }),
);
catRouter.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json({ success: true, category: cat });
  }),
);
catRouter.delete(
  "/:id",
  protect,
  superAdminOnly,
  asyncHandler(async (req, res) => {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Category deleted" });
  }),
);

// ── Review Router ─────────────────────────────────────────────────────────
const reviewRouter = express.Router();
const { Review } = require("../models/index");

// Get all reviews for a specific product only
reviewRouter.get(
  "/product/:productId",
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const reviews = await Review.find({ product: productId })
      .populate("user", "name avatar")
      .sort("-createdAt")
      .lean();
    res.json({ success: true, reviews });
  }),
);

// Create review — strictly tied to product in URL, not body
reviewRouter.post(
  "/product/:productId",
  protect,
  asyncHandler(async (req, res) => {
    const { productId } = req.params;

    // Verify product exists
    const Product = require("../models/Product");
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    // Check user has a delivered order containing this product
    const { Order } = require("../models/index");
    const verifiedPurchase = await Order.findOne({
      user: req.user._id,
      status: "delivered",
      "orderItems.product": productId,
    });

    if (!verifiedPurchase) {
      res.status(403);
      throw new Error(
        "You can only review products you have purchased and received",
      );
    }

    // One review per user per product
    const exists = await Review.findOne({
      user: req.user._id,
      product: productId,
    });
    if (exists) {
      res.status(400);
      throw new Error("You have already reviewed this product");
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating: req.body.rating,
      title: req.body.title,
      comment: req.body.comment,
      isVerifiedPurchase: true,
    });

    const populated = await review.populate("user", "name avatar");
    res.status(201).json({ success: true, review: populated });
  }),
);

// Delete review
reviewRouter.delete(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error("Not found");
    }
    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== "superadmin"
    ) {
      res.status(403);
      throw new Error("Not authorised");
    }
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  }),
);

// ── Wishlist Router ───────────────────────────────────────────────────────
const wishRouter = express.Router();

wishRouter.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json({ success: true, wishlist: user.wishlist });
  }),
);
wishRouter.post(
  "/toggle",
  protect,
  asyncHandler(async (req, res) => {
    const { productId } = req.body;
    const user = await User.findById(req.user._id);
    const idx = user.wishlist.indexOf(productId);
    if (idx === -1) user.wishlist.push(productId);
    else user.wishlist.splice(idx, 1);
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, inWishlist: idx === -1 });
  }),
);

// ── User Router ───────────────────────────────────────────────────────────
const userRouter = express.Router();

userRouter.put(
  "/profile",
  protect,
  asyncHandler(async (req, res) => {
    const { name, address, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, address, phone },
      { new: true, runValidators: true },
    );
    res.json({ success: true, user });
  }),
);

// ── Upload Router ─────────────────────────────────────────────────────────
const uploadRouter = express.Router();
const { upload, cloudinary } = require("../config/cloudinary");

uploadRouter.post(
  "/product-images",
  protect,
  adminOnly,
  (req, res, next) => {
    upload.array("images", 5)(req, res, (err) => {
      if (err) {
        console.error("Multer/Cloudinary error:", err);
        return res.status(500).json({ success: false, message: err.message });
      }
      next();
    });
  },
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No files uploaded" });
    }
    const urls = req.files.map((f) => ({ url: f.path, publicId: f.filename }));
    res.json({ success: true, images: urls });
  },
);

uploadRouter.get(
  "/test",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const result = await cloudinary.api.ping();
    res.json({ success: true, cloudinary: result });
  }),
);

// ── Chat Router ───────────────────────────────────────────────────────────
const chatRouter = express.Router();
const { aiChat } = require("../controllers/chatController");

chatRouter.post("/ai", aiChat);

// ── Exports ───────────────────────────────────────────────────────────────
module.exports = {
  orderRouter,
  paymentRouter,
  adminRouter,
  catRouter,
  reviewRouter,
  wishRouter,
  userRouter,
  uploadRouter,
  chatRouter,
};
