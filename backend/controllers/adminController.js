const asyncHandler = require("express-async-handler");
const { Order } = require("../models/index");
const User = require("../models/User");
const Product = require("../models/Product");

// @desc    Sales analytics dashboard
// @route   GET /api/admin/analytics
// @access  Super Admin
const getAnalytics = asyncHandler(async (req, res) => {
  const { period = "30" } = req.query;
  const daysAgo = new Date(Date.now() - Number(period) * 24 * 60 * 60 * 1000);

  const [
    totalRevenue,
    orderCount,
    userCount,
    productCount,
    revenueByDay,
    ordersByStatus,
    topProducts,
    recentOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { isPaid: true, createdAt: { $gte: daysAgo } } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    Order.countDocuments({ createdAt: { $gte: daysAgo } }),
    User.countDocuments({ createdAt: { $gte: daysAgo }, role: "customer" }),
    Product.countDocuments({ isPublished: true }),
    Order.aggregate([
      { $match: { isPaid: true, createdAt: { $gte: daysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalPrice" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $unwind: "$orderItems" },
      {
        $group: {
          _id: "$orderItems.product",
          name: { $first: "$orderItems.name" },
          totalSold: { $sum: "$orderItems.qty" },
          revenue: {
            $sum: { $multiply: ["$orderItems.price", "$orderItems.qty"] },
          },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
    ]),
    Order.find()
      .populate("user", "name email")
      .sort("-createdAt")
      .limit(10)
      .lean(),
  ]);

  res.json({
    success: true,
    analytics: {
      summary: {
        revenue: totalRevenue[0]?.total || 0,
        orders: orderCount,
        users: userCount,
        products: productCount,
      },
      revenueByDay,
      ordersByStatus,
      topProducts,
      recentOrders,
    },
  });
});

// @desc    List all users
// @route   GET /api/admin/users
// @access  Super Admin
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search)
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort("-createdAt").skip(skip).limit(Number(limit)).lean(),
    User.countDocuments(filter),
  ]);
  res.json({
    success: true,
    users,
    total,
    pages: Math.ceil(total / Number(limit)),
  });
});

// @desc    Add admin — by existing email OR create new
// @route   POST /api/admin/users/create-admin
// @access  Super Admin
const createAdminUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  const existing = await User.findOne({ email });

  if (existing) {
    // If already admin or superadmin, reject
    if (existing.role === "admin" || existing.role === "superadmin") {
      res.status(400);
      throw new Error(`${email} is already an admin`);
    }
    // Promote existing user to admin
    existing.role = "admin";
    await existing.save({ validateBeforeSave: false });
    return res.json({
      success: true,
      promoted: true,
      message: `${existing.name} (${email}) has been promoted to admin`,
      user: { _id: existing._id, name: existing.name, email, role: "admin" },
    });
  }

  // Email not found — require name and password to create new
  if (!name || !password) {
    res.status(400);
    throw new Error(
      "No account found with this email. Please provide name and password to create a new admin.",
    );
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "admin",
    isVerified: true, // admin accounts skip email verification
  });

  res.status(201).json({
    success: true,
    promoted: false,
    message: `New admin account created for ${email}`,
    user: { _id: user._id, name, email, role: "admin" },
  });
});

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Super Admin
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  if (user.role === "superadmin") {
    res.status(403);
    throw new Error("Cannot modify super admin");
  }
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, isActive: user.isActive });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Super Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  if (user.role === "superadmin") {
    res.status(403);
    throw new Error("Cannot delete super admin");
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "User deleted successfully" });
});

// @desc    Change user role
// @route   PUT /api/admin/users/:id/role
// @access  Super Admin
const changeUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["customer", "admin"].includes(role)) {
    res.status(400);
    throw new Error("Invalid role");
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  if (user.role === "superadmin") {
    res.status(403);
    throw new Error("Cannot modify super admin");
  }
  user.role = role;
  await user.save({ validateBeforeSave: false });
  res.json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

module.exports = {
  getAnalytics,
  getUsers,
  createAdminUser,
  toggleUserStatus,
  deleteUser,
  changeUserRole,
};
