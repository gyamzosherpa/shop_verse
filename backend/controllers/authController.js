const crypto = require("crypto");
const asyncHandler = require("express-async-handler");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { generateToken } = require("../utils/generateToken");
const {
  sendEmail,
  verificationEmailTemplate,
  resetPasswordEmailTemplate,
} = require("../utils/sendEmail");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const sendAuthResponse = (res, user, statusCode = 200) => {
  const token = generateToken(user._id, user.role);
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      isVerified: user.isVerified,
    },
  });
};

// @desc    Register — sends verification email
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please provide name, email and password");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  // Generate verification token
  const verifyToken = crypto.randomBytes(32).toString("hex");
  const verifyTokenHash = crypto
    .createHash("sha256")
    .update(verifyToken)
    .digest("hex");

  const user = await User.create({
    name,
    email,
    password,
    role: "customer",
    isVerified: false,
    verificationToken: verifyTokenHash,
    verificationTokenExpire: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  });

  // Send verification email
  const verifyUrl = `${process.env.CLIENT_URL}/auth/verify-email/${verifyToken}`;
  try {
    await sendEmail({
      to: email,
      subject: "Verify your ShopVerse account",
      html: verificationEmailTemplate(name, verifyUrl),
    });
  } catch (err) {
    // If email fails, delete user so they can try again
    await User.findByIdAndDelete(user._id);
    res.status(500);
    throw new Error("Failed to send verification email. Please try again.");
  }

  res.status(201).json({
    success: true,
    message: `Verification email sent to ${email}. Please check your inbox.`,
  });
});

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  // First check if token exists but is expired
  const expiredUser = await User.findOne({ verificationToken: tokenHash });
  if (expiredUser) {
    if (expiredUser.isVerified) {
      // Already verified — just log them in
      return sendAuthResponse(res, expiredUser);
    }
    if (expiredUser.verificationTokenExpire < Date.now()) {
      res.status(400);
      throw new Error("Verification link has expired. Please register again.");
    }
  }

  const user = await User.findOne({
    verificationToken: tokenHash,
    verificationTokenExpire: { $gte: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("Invalid or expired verification link");
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpire = undefined;
  await user.save({ validateBeforeSave: false });

  sendAuthResponse(res, user);
});

// @desc    Resend verification email
// @route   POST /api/auth/resend-verification
// @access  Public
const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error("No account found with this email");
  }
  if (user.isVerified) {
    res.status(400);
    throw new Error("This account is already verified");
  }

  const verifyToken = crypto.randomBytes(32).toString("hex");
  user.verificationToken = crypto
    .createHash("sha256")
    .update(verifyToken)
    .digest("hex");
  user.verificationTokenExpire = Date.now() + 24 * 60 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${process.env.CLIENT_URL}/auth/verify-email/${verifyToken}`;
  await sendEmail({
    to: email,
    subject: "Verify your ShopVerse account",
    html: verificationEmailTemplate(user.name, verifyUrl),
  });

  res.json({
    success: true,
    message: "Verification email resent successfully",
  });
});

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Please provide email and password");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("Account deactivated — contact support");
  }

  if (!user.isVerified) {
    res.status(401).json({
      success: false,
      message: "Please verify your email before logging in",
      notVerified: true,
      email: user.email,
    });
    return;
  }

  sendAuthResponse(res, user);
});

// @desc    Google OAuth
// @route   POST /api/auth/google
// @access  Public
const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const { sub: googleId, email, name, picture } = ticket.getPayload();

  let user = await User.findOne({ $or: [{ googleId }, { email }] });

  if (!user) {
    user = await User.create({
      name,
      email,
      googleId,
      avatar: picture,
      isVerified: true, // Google accounts are pre-verified
      role: "customer",
    });
  } else if (!user.googleId) {
    user.googleId = googleId;
    if (!user.avatar) user.avatar = picture;
    user.isVerified = true;
    await user.save({ validateBeforeSave: false });
  }

  sendAuthResponse(res, user);
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});

// @desc    Forgot password — sends reset email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond same message to prevent email enumeration
  if (!user) {
    res.json({
      success: true,
      message:
        "If an account with that email exists, a reset link has been sent.",
    });
    return;
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/auth/reset-password/${resetToken}`;
  try {
    await sendEmail({
      to: email,
      subject: "Reset your ShopVerse password",
      html: resetPasswordEmailTemplate(user.name, resetUrl),
    });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    res.status(500);
    throw new Error("Failed to send reset email. Please try again.");
  }

  res.json({
    success: true,
    message:
      "If an account with that email exists, a reset link has been sent.",
  });
});

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password || password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");
  const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("Invalid or expired reset link");
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  user.passwordChangedAt = Date.now();
  await user.save();

  sendAuthResponse(res, user);
});

// @desc    Change password (logged in)
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (user.password && !(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  user.password = newPassword;
  user.passwordChangedAt = Date.now();
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});

module.exports = {
  register,
  verifyEmail,
  resendVerification,
  login,
  googleAuth,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};
