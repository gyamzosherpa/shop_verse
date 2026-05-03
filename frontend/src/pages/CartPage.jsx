import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { removeFromCart, updateQty, clearCart, selectCartTotal, selectCartCount } from '@/store/slices/cartSlice';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((s) => s.cart);
  const total = useSelector(selectCartTotal);
  const count = useSelector(selectCartCount);
  const { user } = useSelector((s) => s.auth);

  const shipping = total > 100 ? 0 : 9.99;
  const tax = total * 0.1;
  const orderTotal = total + shipping + tax;

  if (items.length === 0) return (
    <div className="max-w-4xl mx-auto px-6 py-24 text-center">
      <ShoppingBag className="w-20 h-20 text-gray-300 mx-auto mb-6" />
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Add some products to get started</p>
      <Link to="/products" className="btn-primary inline-flex items-center gap-2">
        Continue Shopping <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Shopping Cart</h1>
        <span className="text-gray-500">{count} item{count !== 1 ? 's' : ''}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div key={item._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700 flex gap-5"
              >
                <Link to={`/products/${item.slug || item._id}`} className="flex-shrink-0">
                  <img src={item.thumbnail || item.images?.[0]?.url} alt={item.title}
                    className="w-24 h-24 object-cover rounded-xl bg-gray-100 dark:bg-gray-700" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.slug || item._id}`}>
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate hover:text-indigo-600">{item.title}</h3>
                  </Link>
                  <p className="text-sm text-gray-500 mt-0.5">{item.category?.name}</p>
                  <div className="flex items-center justify-between mt-4">
                    {/* Qty controls */}
                    <div className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <button onClick={() => {
                        if (item.qty <= 1) dispatch(removeFromCart(item._id));
                        else dispatch(updateQty({ id: item._id, qty: item.qty - 1 }));
                      }} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-l-lg">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
                      <button onClick={() => dispatch(updateQty({ id: item._id, qty: Math.min(item.stock, item.qty + 1) }))}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-r-lg">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-bold text-gray-900 dark:text-white">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                      <button onClick={() => dispatch(removeFromCart(item._id))}
                        className="text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <button onClick={() => dispatch(clearCart())}
            className="text-sm text-red-500 hover:underline mt-2">
            Clear cart
          </button>
        </div>

        {/* Order summary */}
        <div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Order Summary</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                <span>Subtotal ({count} items)</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                <span>Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between font-bold text-lg text-gray-900 dark:text-white">
                <span>Total</span>
                <span>${orderTotal.toFixed(2)}</span>
              </div>
            </div>

            {total < 100 && (
              <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl text-sm text-amber-700 dark:text-amber-400">
                Add ${(100 - total).toFixed(2)} more for free shipping!
              </div>
            )}

            <button
              onClick={() => {
                if (!user) return navigate('/auth/login', { state: { from: { pathname: '/checkout' } } });
                navigate('/checkout');
              }}
              className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <Link to="/products" className="block text-center text-sm text-indigo-600 dark:text-indigo-400 mt-4 hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
