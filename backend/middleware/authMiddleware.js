const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// ─── Verify JWT ───────────────────────────────────────────────────────────────
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorised — no token');
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select('+passwordChangedAt');

  if (!user || !user.isActive) {
    res.status(401);
    throw new Error('User not found or deactivated');
  }

  if (user.changedPasswordAfter(decoded.iat)) {
    res.status(401);
    throw new Error('Password recently changed — please log in again');
  }

  req.user = user;
  next();
});

// ─── Role guard factory ───────────────────────────────────────────────────────
const authorize = (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Role '${req.user.role}' is not authorised for this action`);
    }
    next();
  };

// Convenience shorthand guards
const adminOnly      = authorize('admin', 'superadmin');
const superAdminOnly = authorize('superadmin');
const customerOrAbove = authorize('customer', 'admin', 'superadmin');

module.exports = { protect, authorize, adminOnly, superAdminOnly, customerOrAbove };
