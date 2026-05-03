import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  ChevronDown,
  ChevronUp,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { fetchMyOrders } from "@/store/slices/otherSlices";

const STATUS_CONFIG = {
  pending: {
    color:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    icon: Clock,
    step: 0,
  },
  confirmed: {
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    icon: CheckCircle,
    step: 1,
  },
  processing: {
    color:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    icon: RefreshCw,
    step: 2,
  },
  shipped: {
    color:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
    icon: Truck,
    step: 3,
  },
  delivered: {
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    icon: CheckCircle,
    step: 4,
  },
  cancelled: {
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    icon: XCircle,
    step: -1,
  },
  refunded: {
    color: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
    icon: RefreshCw,
    step: -1,
  },
};

const TRACKING_STEPS = [
  {
    key: "pending",
    label: "Order Placed",
    desc: "Your order has been received",
    icon: Package,
  },
  {
    key: "confirmed",
    label: "Confirmed",
    desc: "Your order has been confirmed",
    icon: CheckCircle,
  },
  {
    key: "processing",
    label: "Processing",
    desc: "Your order is being prepared",
    icon: RefreshCw,
  },
  {
    key: "shipped",
    label: "Shipped",
    desc: "Your order is on the way",
    icon: Truck,
  },
  {
    key: "delivered",
    label: "Delivered",
    desc: "Your order has been delivered",
    icon: CheckCircle,
  },
];

function TrackingTimeline({ status }) {
  const currentStep = STATUS_CONFIG[status]?.step ?? 0;
  const isCancelled = status === "cancelled" || status === "refunded";

  if (isCancelled) {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
        <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-red-700 dark:text-red-400 capitalize">
            {status}
          </p>
          <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">
            {status === "cancelled"
              ? "This order has been cancelled"
              : "A refund has been initiated"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Progress bar */}
      <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 dark:bg-gray-700 hidden sm:block">
        <motion.div
          className="h-full bg-indigo-600 rounded-full"
          initial={{ width: 0 }}
          animate={{
            width: `${(currentStep / (TRACKING_STEPS.length - 1)) * 100}%`,
          }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-4 sm:gap-0 relative">
        {TRACKING_STEPS.map((step, i) => {
          const isCompleted = i <= currentStep;
          const isCurrent = i === currentStep;
          const Icon = step.icon;

          return (
            <div
              key={step.key}
              className="flex sm:flex-col items-center sm:items-center gap-3 sm:gap-2 flex-1"
            >
              {/* Circle */}
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: isCurrent ? 1.1 : 1 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border-2 z-10 transition-all ${
                  isCompleted
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                    : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400"
                } ${isCurrent ? "ring-4 ring-indigo-200 dark:ring-indigo-900/50" : ""}`}
              >
                <Icon className="w-4 h-4" />
              </motion.div>

              {/* Label */}
              <div className="sm:text-center">
                <p
                  className={`text-xs font-semibold ${isCompleted ? "text-indigo-600 dark:text-indigo-400" : "text-gray-400 dark:text-gray-500"}`}
                >
                  {step.label}
                </p>
                {isCurrent && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 hidden sm:block">
                    {step.desc}
                  </p>
                )}
              </div>

              {/* Mobile connector line */}
              {i < TRACKING_STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 sm:hidden ${i < currentStep ? "bg-indigo-600" : "bg-gray-200 dark:bg-gray-700"}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);
  const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const StatusIcon = statusConf.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
    >
      {/* ── Order Header ── */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="font-mono text-xs font-bold text-gray-500 dark:text-gray-400">
                #{order._id.slice(-10).toUpperCase()}
              </p>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusConf.color}`}
              >
                <StatusIcon className="w-3 h-3" />
                {order.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            {order.trackingNumber && (
              <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 font-medium">
                📦 Tracking: {order.trackingNumber}
              </p>
            )}
          </div>
          <p className="text-lg font-bold text-gray-900 dark:text-white">
            ${order.totalPrice?.toFixed(2)}
          </p>
        </div>

        {/* Product thumbnails */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-hide">
          {order.orderItems?.slice(0, 5).map((item, i) => (
            <div key={i} className="relative flex-shrink-0">
              <img
                src={item.image}
                alt={item.name}
                className="w-14 h-14 rounded-xl object-cover bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
              />
              {item.qty > 1 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {item.qty}
                </span>
              )}
            </div>
          ))}
          {order.orderItems?.length > 5 && (
            <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-semibold text-gray-500">
                +{order.orderItems.length - 5}
              </span>
            </div>
          )}
        </div>

        {/* Tracking timeline */}
        {order.status !== "cancelled" && order.status !== "refunded" && (
          <div className="mb-4">
            <TrackingTimeline status={order.status} />
          </div>
        )}

        {order.status === "cancelled" || order.status === "refunded" ? (
          <TrackingTimeline status={order.status} />
        ) : null}

        {/* Expand button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center gap-2 py-2 text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-colors mt-2"
        >
          {expanded ? "Hide Details" : "View Order Details"}
          {expanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* ── Expanded Details ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="p-5 space-y-6">
              {/* Order Items */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Order Items ({order.orderItems?.length})
                </h3>
                <div className="space-y-3">
                  {order.orderItems?.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          ${item.price?.toFixed(2)} × {item.qty}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white flex-shrink-0">
                        ${(item.price * item.qty).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping + Payment info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Shipping address */}
                {order.shippingAddress && (
                  <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Shipping To
                      </p>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {order.shippingAddress.street}
                      <br />
                      {order.shippingAddress.city},{" "}
                      {order.shippingAddress.state} {order.shippingAddress.zip}
                      <br />
                      {order.shippingAddress.country}
                    </p>
                  </div>
                )}

                {/* Payment info */}
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Payment
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Method
                      </span>
                      <span className="text-gray-700 dark:text-gray-300 capitalize font-medium">
                        {order.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Status
                      </span>
                      <span
                        className={`font-semibold ${order.isPaid ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400"}`}
                      >
                        {order.isPaid ? "✓ Paid" : "Pending"}
                      </span>
                    </div>
                    {order.isPaid && order.paidAt && (
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">Paid on</span>
                        <span className="text-gray-500">
                          {new Date(order.paidAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Price breakdown */}
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <h3 className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-3">
                  Price Breakdown
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      Subtotal
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">
                      ${order.itemsPrice?.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      Shipping
                    </span>
                    <span
                      className={
                        order.shippingPrice === 0
                          ? "text-green-600 font-medium"
                          : "text-gray-700 dark:text-gray-300"
                      }
                    >
                      {order.shippingPrice === 0
                        ? "Free"
                        : `$${order.shippingPrice?.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      Tax
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">
                      ${order.taxPrice?.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-200 dark:border-gray-600">
                    <span className="text-gray-900 dark:text-white">Total</span>
                    <span className="text-gray-900 dark:text-white">
                      ${order.totalPrice?.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delivered date */}
              {order.isDelivered && order.deliveredAt && (
                <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-green-700 dark:text-green-400">
                      Order Delivered
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-500">
                      Delivered on{" "}
                      {new Date(order.deliveredAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function MyOrdersPage() {
  const dispatch = useDispatch();
  const { list: orders, loading } = useSelector((s) => s.orders);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, []);

  if (!orders.length && !loading)
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <Package className="w-20 h-20 text-gray-300 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          No orders yet
        </h2>
        <p className="text-gray-500 mb-6">
          Your order history will appear here once you make a purchase.
        </p>
        <Link to="/products" className="btn-primary inline-block">
          Start Shopping
        </Link>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            My Orders
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {orders.length} order{orders.length !== 1 ? "s" : ""} total
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <OrderCard key={order._id} order={order} />
        ))}
      </div>
    </div>
  );
}
