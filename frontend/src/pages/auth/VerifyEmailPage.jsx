import { useDispatch } from "react-redux";
import { syncFromStorage } from "@/store/slices/authSlice";
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Loader } from "lucide-react";
import api from "@/utils/api";

export default function VerifyEmailPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const calledRef = useRef(false); // prevent double call in React StrictMode

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    if (!token) {
      setStatus("error");
      setMessage("No verification token found in the link.");
      return;
    }

    api
      .get(`/auth/verify-email/${token}`)
      .then(({ data }) => {
        // Save login state
        if (data.token) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          dispatch(syncFromStorage());
        }
        setStatus("success");
        setTimeout(() => navigate("/"), 3000);
      })
      .catch((err) => {
        const msg = err.response?.data?.message || "Verification failed";
        // If already verified (user tries clicking link again)
        if (msg.toLowerCase().includes("already")) {
          setStatus("already");
        } else {
          setStatus("error");
          setMessage(msg);
        }
      });
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50 dark:bg-gray-950">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-800 p-8 text-center"
      >
        {/* Loading */}
        {status === "loading" && (
          <>
            <div className="w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mx-auto mb-6">
              <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Verifying your email…
            </h2>
            <p className="text-gray-500 mt-2 text-sm">Please wait a moment.</p>
          </>
        )}

        {/* Success */}
        {status === "success" && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Email Verified! 🎉
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-2">
              Your account is now active.
            </p>
            <p className="text-sm text-gray-400 mb-6">
              Redirecting you to ShopVerse in 3 seconds…
            </p>
            <Link to="/" className="btn-primary block text-center py-3">
              Go to ShopVerse Now
            </Link>
          </>
        )}

        {/* Already verified */}
        {status === "already" && (
          <>
            <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-blue-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Already Verified
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Your email is already verified. You can sign in to your account.
            </p>
            <Link
              to="/auth/login"
              className="btn-primary block text-center py-3"
            >
              Go to Login
            </Link>
          </>
        )}

        {/* Error */}
        {status === "error" && (
          <>
            <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-12 h-12 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Verification Failed
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-2">{message}</p>
            <p className="text-sm text-gray-400 mb-6">
              The link may have expired. Links are valid for 24 hours.
            </p>
            <Link
              to="/auth/register"
              className="btn-primary block text-center py-3 mb-3"
            >
              Register Again
            </Link>
            <Link
              to="/auth/login"
              className="btn-secondary block text-center py-3"
            >
              Back to Login
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
}
