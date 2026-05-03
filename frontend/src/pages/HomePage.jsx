import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Zap, Shield, Star, Truck } from "lucide-react";
import HeroSection from "@/components/common/HeroSection";
import { fetchProducts } from "@/store/slices/otherSlices";
import ProductCard from "@/components/common/ProductCard";
import api from "@/utils/api";

const FEATURES = [
  {
    icon: Zap,
    title: "Fast Delivery",
    desc: "Same-day shipping over $50",
    color:
      "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    desc: "PCI-compliant Stripe",
    color:
      "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
  },
  {
    icon: Star,
    title: "Top Rated",
    desc: "Verified buyer reviews",
    color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
  },
  {
    icon: Truck,
    title: "Free Returns",
    desc: "30-day hassle-free",
    color:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
  },
];

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <div className="skeleton aspect-square w-full" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
        <div className="skeleton h-5 w-1/4 rounded" />
      </div>
    </div>
  );
}

// Floating vertical features sidebar
function FloatingFeatures() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    // Show after slight delay on mount
    const t = setTimeout(() => setVisible(true), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 18,
            delay: 0.2,
          }}
          className="fixed left-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3 hidden lg:flex"
        >
          {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.3 + i * 0.1,
                type: "spring",
                stiffness: 150,
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="relative flex items-center gap-0 cursor-default"
            >
              {/* Icon pill — always visible */}
              <motion.div
                animate={{ scale: hovered === i ? 1.1 : 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0 ${color} border border-white/50 dark:border-gray-700`}
              >
                <Icon className="w-5 h-5" />
              </motion.div>

              {/* Label — slides in on hover */}
              <AnimatePresence>
                {hovered === i && (
                  <motion.div
                    initial={{ opacity: 0, width: 0, x: -10 }}
                    animate={{ opacity: 1, width: "auto", x: 0 }}
                    exit={{ opacity: 0, width: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="ml-2 overflow-hidden whitespace-nowrap"
                  >
                    <div className="bg-white dark:bg-gray-800 rounded-xl px-3 py-2 shadow-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-bold text-gray-900 dark:text-white">
                        {title}
                      </p>
                      <p className="text-xs text-gray-400">{desc}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}

          {/* Vertical line connector */}
          <motion.div
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="absolute left-5 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-gray-300 dark:via-gray-600 to-transparent -z-10"
            style={{ transformOrigin: "top" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function HomePage() {
  const dispatch = useDispatch();
  const { items: allProducts, loading } = useSelector((s) => s.products);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchProducts({ limit: 15, sort: "-createdAt" }));
    api
      .get("/products?featured=true&limit=5")
      .then(({ data }) => setFeaturedProducts(data.products || []))
      .finally(() => setFeaturedLoading(false));
  }, [dispatch]);

  return (
    <div className="bg-gray-50 dark:bg-gray-950">
      {/* Floating sidebar features */}
      <FloatingFeatures />

      <HeroSection />

      {/* Latest Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Latest Products
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {allProducts.length} products
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array(15)
              .fill(0)
              .map((_, i) => (
                <SkeletonCard key={i} />
              ))}
          </div>
        ) : allProducts.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
            <p className="text-5xl mb-4">🛍️</p>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No products yet
            </h3>
            <p className="text-gray-500 text-sm">
              Add products from the admin panel to see them here
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {allProducts.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all duration-200 hover:scale-105 shadow-lg shadow-indigo-500/25"
              >
                View All Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Featured Products */}
      {(featuredLoading || featuredProducts.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Featured Products
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Hand-picked top selections
              </p>
            </div>
            <Link
              to="/products?featured=true"
              className="flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
            >
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {featuredProducts.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
