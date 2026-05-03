const asyncHandler = require('express-async-handler');
const { Order } = require('../models/index');
const Product = require('../models/Product');

// @desc    Create order
// @route   POST /api/orders
// @access  Private (customer+)
const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;

  if (!orderItems?.length) {
    res.status(400); throw new Error('No order items');
  }

  // Verify prices server-side
  const itemsFromDB = await Promise.all(
    orderItems.map(item => Product.findById(item.product))
  );

  const validatedItems = orderItems.map((item, i) => {
    const dbProduct = itemsFromDB[i];
    if (!dbProduct) throw new Error(`Product ${item.product} not found`);
    if (dbProduct.stock < item.qty) throw new Error(`Insufficient stock for ${dbProduct.title}`);
    return {
      product: item.product,
      name: dbProduct.title,
      image: dbProduct.thumbnail,
      price: dbProduct.price,
      qty: item.qty,
    };
  });

  const itemsPrice = validatedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const taxPrice = Math.round(itemsPrice * 0.1 * 100) / 100;
  const shippingPrice = itemsPrice > 100 ? 0 : 9.99;
  const totalPrice = Math.round((itemsPrice + taxPrice + shippingPrice) * 100) / 100;

  const order = await Order.create({
    user: req.user._id,
    orderItems: validatedItems,
    shippingAddress,
    paymentMethod,
    itemsPrice, taxPrice, shippingPrice, totalPrice,
  });

  // Decrement stock
  await Promise.all(
    validatedItems.map(item =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty, totalSales: item.qty } })
    )
  );

  res.status(201).json({ success: true, order });
});

// @desc    Get my orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('orderItems.product', 'title thumbnail')
    .sort('-createdAt')
    .lean();
  res.json({ success: true, orders });
});

// @desc    Get order by id
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('orderItems.product', 'title thumbnail');

  if (!order) { res.status(404); throw new Error('Order not found'); }

  // Customers can only see their own orders
  if (req.user.role === 'customer' && order.user._id.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorised');
  }

  res.json({ success: true, order });
});

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
// @access  Admin+
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  order.status = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === 'delivered') { order.isDelivered = true; order.deliveredAt = Date.now(); }

  await order.save();
  res.json({ success: true, order });
});

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Admin+
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const filter = status ? { status } : {};
  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, orders, total, pages: Math.ceil(total / Number(limit)) });
});

module.exports = { createOrder, getMyOrders, getOrderById, updateOrderStatus, getAllOrders };
