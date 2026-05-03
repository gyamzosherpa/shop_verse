import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { addToCart } from "@/store/slices/cartSlice";
import { toggleWishlist } from "@/store/slices/otherSlices";
import toast from "react-hot-toast";

export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { ids: wishIds } = useSelector((s) => s.wishlist);
  const { user } = useSelector((s) => s.auth);
  const inWishlist = wishIds.includes(product._id);

  const isCustomer = !user || user.role === "customer";

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Please sign in to add to cart");
      navigate("/auth/login");
      return;
    }
    dispatch(addToCart(product));
    toast.success("Added to cart");
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Please sign in");
      navigate("/auth/login");
      return;
    }
    dispatch(toggleWishlist(product._id));
  };

  const discount = product.comparePrice
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group"
    >
      <Link to={`/products/${product.slug || product._id}`} className="block">
        <div className="relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 mb-3 aspect-square">
          {product.thumbnail || product.images?.[0]?.url ? (
            <img
              src={product.thumbnail || product.images[0].url}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
              📦
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-md">
                -{discount}%
              </span>
            )}
            {product.stock === 0 && (
              <span className="px-2 py-0.5 bg-gray-800/80 text-white text-xs rounded-md">
                Sold out
              </span>
            )}
          </div>

          {/* Action buttons — customers only */}
          {isCustomer && (
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={handleWishlist}
                className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors ${
                  inWishlist
                    ? "bg-red-500 text-white"
                    : "bg-white text-gray-600 hover:text-red-500"
                }`}
              >
                <Heart
                  className="w-4 h-4"
                  fill={inWishlist ? "currentColor" : "none"}
                />
              </button>
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md hover:bg-indigo-500 disabled:opacity-40"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div>
          <p className="text-xs text-gray-400 mb-1">{product.category?.name}</p>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight mb-2 line-clamp-2">
            {product.title}
          </h3>
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-3.5 h-3.5 ${s <= Math.round(product.rating) ? "text-amber-400 fill-current" : "text-gray-300"}`}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500">
              ({product.numReviews})
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-gray-900 dark:text-white">
              ${product.price?.toFixed(2)}
            </span>
            {product.comparePrice && (
              <span className="text-xs text-gray-400 line-through">
                ${product.comparePrice?.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
