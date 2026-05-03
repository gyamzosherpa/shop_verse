import { syncFromStorage } from "@/store/slices/authSlice";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { login, googleLogin, clearError } from "@/store/slices/authSlice";
import toast from "react-hot-toast";
import api from "@/utils/api";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const googleBtnRef = useRef();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [notVerified, setNotVerified] = useState(false);
  const [resending, setResending] = useState(false);

  const { loading, error, user } = useSelector((s) => s.auth);
  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (user) {
      if (user.role === "admin" || user.role === "superadmin")
        navigate("/admin", { replace: true });
      else navigate(from, { replace: true });
    }
  }, [user]);

  useEffect(() => {
    if (window.google && googleBtnRef.current) {
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
        callback: async ({ credential }) => {
          const result = await dispatch(googleLogin(credential));
          if (!result.error) {
            toast.success("Signed in with Google!");
            navigate(from, { replace: true });
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 360,
      });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotVerified(false);
    dispatch(clearError());
    try {
      const { data } = await api.post("/auth/login", form);
      if (data.notVerified) {
        setNotVerified(true);
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      // Sync Redux state so API calls work immediately
      dispatch(syncFromStorage());
      const dest =
        data.user.role === "admin" || data.user.role === "superadmin"
          ? "/admin"
          : from || "/";
      navigate(dest, { replace: true });
    } catch (err) {
      const errData = err.response?.data;
      if (errData?.notVerified) setNotVerified(true);
      else
        dispatch({
          type: "auth/login/rejected",
          payload: errData?.message || "Invalid email or password",
        });
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      await api.post("/auth/resend-verification", { email: form.email });
      toast.success("Verification email sent! Check your inbox.");
    } catch {
      toast.error("Failed to resend. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50 dark:bg-gray-950">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-800 p-8">
          <div className="text-center mb-8">
            <Link to="/">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg mx-auto mb-6">
                S
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Sign in to your ShopVerse account
            </p>
          </div>

          {/* Not verified banner */}
          {notVerified && (
            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl mb-4">
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-1">
                Email not verified
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-500 mb-3">
                Please verify your email before logging in. Check your inbox for
                the verification link.
              </p>
              <button
                onClick={handleResendVerification}
                disabled={resending}
                className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
              >
                {resending ? "Sending…" : "Resend verification email →"}
              </button>
            </div>
          )}

          {error && !notVerified && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="input-field pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Password
                </label>
                <Link
                  to="/auth/forgot-password"
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className="input-field pl-10 pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-2"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-gray-700" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-white dark:bg-gray-900 text-sm text-gray-400">
                or continue with
              </span>
            </div>
          </div>

          <div
            ref={googleBtnRef}
            className="flex justify-center min-h-[44px]"
          />

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Don't have an account?{" "}
            <Link
              to="/auth/register"
              className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
            >
              Sign up free
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
