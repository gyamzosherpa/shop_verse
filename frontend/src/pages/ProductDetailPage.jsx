import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Heart,
  Star,
  Minus,
  Plus,
  Truck,
  Shield,
  RotateCcw,
  ChevronLeft,
  CheckCircle,
} from "lucide-react";
import { fetchProduct, toggleWishlist } from "@/store/slices/otherSlices";
import { addToCart } from "@/store/slices/cartSlice";
import ProductCard from "@/components/common/ProductCard";
import api from "@/utils/api";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: product, loading } = useSelector((s) => s.products);
  const { user } = useSelector((s) => s.auth);
  const { ids: wishIds } = useSelector((s) => s.wishlist);

  const [qty, setQty] = useState(1);
  const [selectedImg, setSelectedImg] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    comment: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  const isCustomer = !user || user.role === "customer";

  useEffect(() => {
    dispatch(fetchProduct(slug));
    setSelectedImg(0);
    setActiveTab("description");
    setCanReview(false);
    setAlreadyReviewed(false);
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (!product?._id) return;

    // Load reviews
    api
      .get(`/reviews/product/${product._id}`)
      .then(({ data }) => {
        const list = data.reviews || [];
        setReviews(list);
        if (user) {
          const mine = list.find(
            (r) =>
              r.user?._id === user._id || r.user?._id === user._id?.toString(),
          );
          if (mine) setAlreadyReviewed(true);
        }
      })
      .catch(() => setReviews([]));

    // Load related
    api
      .get(`/products/${product._id}/related`)
      .then(({ data }) => {
        setRelated(data.products || []);
      })
      .catch(() => setRelated([]));

    // Check if user has a delivered order for this product
    if (user && isCustomer) {
      api
        .get("/orders/myorders")
        .then(({ data }) => {
          const hasDelivered = data.orders?.some(
            (order) =>
              order.status === "delivered" &&
              order.orderItems?.some((item) => {
                const itemId = item.product?._id || item.product;
                return (
                  itemId === product._id || itemId?.toString() === product._id
                );
              }),
          );
          setCanReview(!!hasDelivered);
        })
        .catch(() => setCanReview(false));
    }
  }, [product?._id, user?._id]);

  const handleAddToCart = () => {
    if (!user) {
      toast.error("Please sign in");
      navigate("/auth/login");
      return;
    }
    dispatch(addToCart({ ...product, qty }));
    toast.success(`${qty}× ${product.title} added to cart`);
  };

  const handleWishlist = () => {
    if (!user) {
      toast.error("Please sign in");
      navigate("/auth/login");
      return;
    }
    dispatch(toggleWishlist(product._id));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.error("Please write a comment");
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(
        `/reviews/product/${product._id}`,
        reviewForm,
      );
      setReviews((prev) => [data.review, ...prev]);
      setAlreadyReviewed(true);
      setReviewForm({ rating: 5, title: "", comment: "" });
      toast.success("Review submitted!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading)
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="skeleton aspect-square rounded-2xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-3/4 rounded" />
            <div className="skeleton h-6 w-1/3 rounded" />
            <div className="skeleton h-24 w-full rounded" />
            <div className="skeleton h-12 w-1/2 rounded" />
          </div>
        </div>
      </div>
    );

  if (!product)
    return (
      <div className="text-center py-24">
        <p className="text-5xl mb-4">🔍</p>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Product not found
        </h2>
        <button onClick={() => navigate("/products")} className="btn-primary">
          Back to Products
        </button>
      </div>
    );

  const images = product.images?.length
    ? product.images
    : product.thumbnail
      ? [{ url: product.thumbnail }]
      : [];
  const inWishlist = wishIds.includes(product._id);
  const discount = product.comparePrice
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 bg-transparent">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white mb-8 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back
      </button>

      {/* Product section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <AnimatePresence mode="wait">
              {images.length > 0 ? (
                <motion.img
                  key={selectedImg}
                  src={images[selectedImg]?.url || images[selectedImg]}
                  alt={product.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">
                  📦
                </div>
              )}
            </AnimatePresence>
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto scrollbar-hide">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImg(i)}
                  className={`w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-colors ${
                    selectedImg === i
                      ? "border-indigo-600"
                      : "border-transparent hover:border-gray-300"
                  }`}
                >
                  <img
                    src={img.url || img}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <span className="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-semibold rounded-full mb-3">
            {product.category?.name}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
            {product.title}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-5 h-5 ${s <= Math.round(product.rating) ? "text-amber-400 fill-current" : "text-gray-300"}`}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {product.rating?.toFixed(1)}
            </span>
            <span className="text-sm text-gray-400">
              ({reviews.length} reviews)
            </span>
            {product.brand && (
              <span className="text-sm text-gray-400">· {product.brand}</span>
            )}
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-5">
            <span className="text-4xl font-bold text-gray-900 dark:text-white">
              ${product.price?.toFixed(2)}
            </span>
            {product.comparePrice && (
              <>
                <span className="text-xl text-gray-400 line-through">
                  ${product.comparePrice?.toFixed(2)}
                </span>
                <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-bold rounded-lg">
                  -{discount}% OFF
                </span>
              </>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-5 text-sm">
              {product.shortDescription}
            </p>
          )}

          {/* Stock */}
          <div className="flex items-center gap-2 mb-5">
            <div
              className={`w-2 h-2 rounded-full ${product.stock > 0 ? "bg-green-500" : "bg-red-500"}`}
            />
            <span
              className={`text-sm font-medium ${product.stock > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
            >
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>

          {/* Qty + cart — customers only */}
          {isCustomer && (
            <>
              <div className="flex items-center gap-4 mb-5">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Quantity:
                </span>
                <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-semibold text-gray-900 dark:text-white">
                    {qty}
                  </span>
                  <button
                    onClick={() =>
                      setQty((q) => Math.min(product.stock, q + 1))
                    }
                    disabled={product.stock === 0}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex gap-3 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 py-3.5 text-base"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </button>
                <button
                  onClick={handleWishlist}
                  className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-colors ${
                    inWishlist
                      ? "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-500"
                      : "border-gray-300 dark:border-gray-600 text-gray-500 hover:border-red-400 hover:text-red-500"
                  }`}
                >
                  <Heart
                    className="w-5 h-5"
                    fill={inWishlist ? "currentColor" : "none"}
                  />
                </button>
              </div>
            </>
          )}

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            {[
              { icon: Truck, label: "Free shipping over $100" },
              { icon: Shield, label: "Secure checkout" },
              { icon: RotateCcw, label: "30-day returns" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center text-center gap-1.5"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-12">
        {/* Tab buttons */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-8 overflow-x-auto scrollbar-hide">
          {["description", "features", "reviews"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize whitespace-nowrap transition-colors flex items-center gap-2 ${
                activeTab === tab
                  ? "border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              {tab}
              {tab === "features" && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                    product.features?.length > 0
                      ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-400"
                  }`}
                >
                  {product.features?.length || 0}
                </span>
              )}
              {tab === "reviews" && (
                <span className="px-1.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                  {reviews.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Description */}
        {activeTab === "description" && (
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-base">
            {product.description || "No description available."}
          </p>
        )}

        {/* Features */}
        {activeTab === "features" &&
          (product.features && product.features.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <span className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                    {f}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-gray-500 dark:text-gray-400">
                No features listed for this product.
              </p>
            </div>
          ))}

        {/* Reviews */}
        {activeTab === "reviews" && (
          <div className="space-y-5">
            {/* ── Write review section ── */}
            {isCustomer && user ? (
              alreadyReviewed ? (
                /* Already reviewed */
                <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-green-700 dark:text-green-400">
                      You already reviewed this product
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-500 mt-0.5">
                      Your review is visible below.
                    </p>
                  </div>
                </div>
              ) : canReview ? (
                /* Can review — has delivered order */
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2 mb-5">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Write a Review
                    </h3>
                    <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full font-medium">
                      Verified Purchase
                    </span>
                  </div>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                        Your Rating
                      </label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() =>
                              setReviewForm((p) => ({ ...p, rating: s }))
                            }
                          >
                            <Star
                              className={`w-8 h-8 transition-colors ${
                                s <= reviewForm.rating
                                  ? "text-amber-400 fill-current"
                                  : "text-gray-300 hover:text-amber-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                        Title (optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Summarise your review"
                        value={reviewForm.title}
                        onChange={(e) =>
                          setReviewForm((p) => ({
                            ...p,
                            title: e.target.value,
                          }))
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                        Your Review *
                      </label>
                      <textarea
                        placeholder="Share your experience with this product…"
                        rows={4}
                        value={reviewForm.comment}
                        required
                        onChange={(e) =>
                          setReviewForm((p) => ({
                            ...p,
                            comment: e.target.value,
                          }))
                        }
                        className="input-field resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="btn-primary"
                    >
                      {submittingReview ? "Submitting…" : "Submit Review"}
                    </button>
                  </form>
                </div>
              ) : (
                /* No delivered order */
                <div className="p-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
                      <ShoppingCart className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                        Purchase required to write a review
                      </p>
                      <p className="text-xs text-amber-600 dark:text-amber-500 mt-1 leading-relaxed">
                        Only customers who have purchased and received this
                        product can leave a review.
                      </p>
                      <Link
                        to="/products"
                        className="inline-block mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                      >
                        Browse products →
                      </Link>
                    </div>
                  </div>
                </div>
              )
            ) : !user ? (
              /* Not logged in */
              <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl text-center">
                <p className="text-sm text-indigo-700 dark:text-indigo-300">
                  <button
                    onClick={() => navigate("/auth/login")}
                    className="font-semibold hover:underline"
                  >
                    Sign in
                  </button>{" "}
                  and purchase this product to write a review
                </p>
              </div>
            ) : null}

            {/* ── Reviews list ── */}
            {reviews.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
                <p className="text-4xl mb-3">⭐</p>
                <p className="text-gray-500 dark:text-gray-400 font-medium">
                  No reviews yet
                </p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                  Be the first to review this product after purchase
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div
                    key={r._id}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 flex-shrink-0 text-sm">
                        {r.user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">
                            {r.user?.name}
                          </span>
                          {r.isVerifiedPurchase && (
                            <span className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> Verified
                              Purchase
                            </span>
                          )}
                          <span className="text-xs text-gray-400 ml-auto">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${s <= r.rating ? "text-amber-400 fill-current" : "text-gray-300"}`}
                            />
                          ))}
                        </div>
                        {r.title && (
                          <p className="font-semibold text-sm text-gray-800 dark:text-gray-200 mb-1">
                            {r.title}
                          </p>
                        )}
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                          {r.comment}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {related.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
