const express = require("express");
const router = express.Router();
const {
  getAnalytics,
  getUsers,
  createAdminUser,
  toggleUserStatus,
  deleteUser,
  changeUserRole,
} = require("../controllers/adminController");
const { protect, superAdminOnly } = require("../middleware/authMiddleware");

router.get("/analytics", protect, superAdminOnly, getAnalytics);
router.get("/users", protect, superAdminOnly, getUsers);
router.post("/users/create-admin", protect, superAdminOnly, createAdminUser);
router.put(
  "/users/:id/toggle-status",
  protect,
  superAdminOnly,
  toggleUserStatus,
);
router.put("/users/:id/role", protect, superAdminOnly, changeUserRole);
router.delete("/users/:id", protect, superAdminOnly, deleteUser);

module.exports = router;
