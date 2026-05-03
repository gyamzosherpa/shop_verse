import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import MainLayout from "@/components/common/MainLayout";
import AdminLayout from "@/components/admin/AdminLayout";

import HomePage from "@/pages/HomePage";
import ProductsPage from "@/pages/ProductsPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import OrderSuccessPage from "@/pages/OrderSuccessPage";
import ProfilePage from "@/pages/ProfilePage";
import MyOrdersPage from "@/pages/MyOrdersPage";
import WishlistPage from "@/pages/WishlistPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import VerifyEmailPage from "@/pages/auth/VerifyEmailPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import NotFoundPage from "@/pages/NotFoundPage";

import AdminDashboard from "@/pages/admin/DashboardPage";
import AdminProducts from "@/pages/admin/ProductsPage";
import AdminOrders from "@/pages/admin/OrdersPage";
import AdminUsers from "@/pages/admin/UsersPage";
import AdminCategories from "@/pages/admin/CategoriesPage";

import AIChatbot from "@/components/chatbot/AIChatbot";
import PrivateRoute from "@/components/common/PrivateRoute";
import AdminRoute from "@/components/common/AdminRoute";

// Read user directly from localStorage — works on first render / refresh
function getUserFromStorage() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

function isAdminUser(user) {
  return user?.role === "admin" || user?.role === "superadmin";
}

// Home route — redirect admin to /admin on every render including refresh
function HomeRoute() {
  const storedUser = getUserFromStorage();
  if (isAdminUser(storedUser)) return <Navigate to="/admin" replace />;
  return <HomePage />;
}

// Block admin from customer-only pages
function CustomerOnlyRoute({ children }) {
  const storedUser = getUserFromStorage();
  if (isAdminUser(storedUser)) return <Navigate to="/admin" replace />;
  return children;
}

function App() {
  const { darkMode } = useSelector((s) => s.ui);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route
            path="/auth/verify-email/:token"
            element={<VerifyEmailPage />}
          />
          <Route
            path="/auth/forgot-password"
            element={<ForgotPasswordPage />}
          />
          <Route
            path="/auth/reset-password/:token"
            element={<ResetPasswordPage />}
          />
          <Route
            path="/cart"
            element={
              <CustomerOnlyRoute>
                <CartPage />
              </CustomerOnlyRoute>
            }
          />
        </Route>

        {/* Protected customer routes */}
        <Route
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route
            path="/checkout"
            element={
              <CustomerOnlyRoute>
                <CheckoutPage />
              </CustomerOnlyRoute>
            }
          />
          <Route
            path="/order-success/:id"
            element={
              <CustomerOnlyRoute>
                <OrderSuccessPage />
              </CustomerOnlyRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <CustomerOnlyRoute>
                <ProfilePage />
              </CustomerOnlyRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <CustomerOnlyRoute>
                <MyOrdersPage />
              </CustomerOnlyRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <CustomerOnlyRoute>
                <WishlistPage />
              </CustomerOnlyRoute>
            }
          />
        </Route>

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="categories" element={<AdminCategories />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <AIChatbot />
    </>
  );
}

export default App;
