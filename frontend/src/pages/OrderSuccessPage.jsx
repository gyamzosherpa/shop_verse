import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  CheckCircle,
  Package,
  ArrowRight,
  MapPin,
  CreditCard,
} from "lucide-react";
import { motion } from "framer-motion";
import api from "@/utils/api";

export function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order));
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      {/* Success header */}
      <div className="text-center mb-10">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-14 h-14 text-green-500" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Order Confirmed! 🎉
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Thank you for your purchase. We'll send you an update when it ships.
          </p>
          {order && (
            <p className="text-sm text-gray-400 mt-2">
              Order ID:{" "}
              <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs">
                {order._id}
              </code>
            </p>
          )}
        </motion.div>
      </div>

      {/* Order summary */}
      {order && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6"
        >
          {/* Items */}
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Items Ordered ({order.orderItems?.length})
          </h3>
          <div className="space-y-3 mb-6">
            {order.orderItems?.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-xl object-cover bg-gray-100 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    Qty: {item.qty} × ${item.price?.toFixed(2)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  ${(item.price * item.qty).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Price summary */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-1.5">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>${order.itemsPrice?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Shipping</span>
              <span>
                {order.shippingPrice === 0
                  ? "Free"
                  : `$${order.shippingPrice?.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Tax</span>
              <span>${order.taxPrice?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
              <span>Total</span>
              <span>${order.totalPrice?.toFixed(2)}</span>
            </div>
          </div>

          {/* Shipping address */}
          {order.shippingAddress && (
            <div className="mt-5 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Shipping To
                </p>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                {order.shippingAddress.state} {order.shippingAddress.zip},{" "}
                {order.shippingAddress.country}
              </p>
            </div>
          )}

          {/* Payment status */}
          <div className="mt-4 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Payment:{" "}
              <span
                className={`font-semibold ${order.isPaid ? "text-green-600 dark:text-green-400" : "text-amber-600"}`}
              >
                {order.isPaid ? "✓ Paid" : "Pending"}
              </span>
            </p>
          </div>
        </motion.div>
      )}

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Link
          to="/my-orders"
          className="btn-primary flex items-center justify-center gap-2 flex-1 py-3"
        >
          <Package className="w-4 h-4" /> Track Your Order
        </Link>
        <Link
          to="/products"
          className="btn-secondary flex items-center justify-center gap-2 flex-1 py-3"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>
    </div>
  );
}

export default OrderSuccessPage;
