import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { MapPin, CreditCard, Truck, ChevronRight } from 'lucide-react';
import { placeOrder } from '@/store/slices/otherSlices';
import { clearCart, selectCartTotal } from '@/store/slices/cartSlice';
import api from '@/utils/api';
import toast from 'react-hot-toast';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CARD_STYLE = {
  style: {
    base: {
      fontSize: '16px',
      color: '#1f2937',
      '::placeholder': { color: '#9ca3af' },
      fontFamily: '"Plus Jakarta Sans", sans-serif',
    },
    invalid: { color: '#ef4444' },
  },
};

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((s) => s.cart);
  const subtotal = useSelector(selectCartTotal);
  const { user } = useSelector((s) => s.auth);

  const [step, setStep] = useState(1); // 1=address, 2=payment
  const [processing, setProcessing] = useState(false);
  const [address, setAddress] = useState({
    street: '', city: '', state: '', country: 'US', zip: '',
  });

  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);

    try {
      // 1. Create order
      const orderResult = await dispatch(placeOrder({
        orderItems: items.map(i => ({ product: i._id, qty: i.qty })),
        shippingAddress: address,
        paymentMethod: 'stripe',
      }));

      if (orderResult.error) throw new Error(orderResult.error.message);
      const order = orderResult.payload;

      // 2. Get payment intent
      const { data } = await api.post('/payments/create-intent', { orderId: order._id });

      // 3. Confirm card payment
      const { error: stripeError } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: user.name, email: user.email },
        },
      });

      if (stripeError) throw new Error(stripeError.message);

      dispatch(clearCart());
      toast.success('Order placed successfully! 🎉');
      navigate(`/order-success/${order._id}`);
    } catch (err) {
      toast.error(err.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-10">
        {[{ n: 1, label: 'Shipping', icon: MapPin }, { n: 2, label: 'Payment', icon: CreditCard }].map((s, i) => (
          <div key={s.n} className="flex items-center gap-3">
            <button onClick={() => step === 2 && s.n === 1 && setStep(1)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                step >= s.n ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
              }`}>
              <s.icon className="w-4 h-4" /> {s.label}
            </button>
            {i === 0 && <ChevronRight className="w-4 h-4 text-gray-400" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Truck className="w-5 h-5 text-indigo-600" /> Shipping Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Street address</label>
                  <input type="text" value={address.street} required
                    onChange={(e) => setAddress(p => ({ ...p, street: e.target.value }))}
                    className="input-field" placeholder="123 Main St" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">City</label>
                  <input type="text" value={address.city} required
                    onChange={(e) => setAddress(p => ({ ...p, city: e.target.value }))}
                    className="input-field" placeholder="New York" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">State</label>
                  <input type="text" value={address.state} required
                    onChange={(e) => setAddress(p => ({ ...p, state: e.target.value }))}
                    className="input-field" placeholder="NY" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">ZIP code</label>
                  <input type="text" value={address.zip} required
                    onChange={(e) => setAddress(p => ({ ...p, zip: e.target.value }))}
                    className="input-field" placeholder="10001" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Country</label>
                  <select value={address.country}
                    onChange={(e) => setAddress(p => ({ ...p, country: e.target.value }))}
                    className="input-field">
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                    <option value="CA">Canada</option>
                    <option value="AU">Australia</option>
                  </select>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!address.street || !address.city || !address.zip) return toast.error('Please fill all fields');
                  setStep(2);
                }}
                className="btn-primary mt-6 flex items-center gap-2">
                Continue to Payment <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-600" /> Payment Details
              </h2>
              <form onSubmit={handlePlaceOrder}>
                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl mb-6">
                  <CardElement options={CARD_STYLE} />
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3 text-sm text-blue-700 dark:text-blue-400 mb-6">
                  🔒 Test with Stripe card: <code className="font-mono">4242 4242 4242 4242</code> · Any future date · Any CVC
                </div>
                <button type="submit" disabled={processing || !stripe}
                  className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
                  {processing ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing…</>
                  ) : (
                    <>Pay ${total.toFixed(2)}</>
                  )}
                </button>
              </form>
            </motion.div>
          )}
        </div>

        {/* Order summary */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 h-fit sticky top-24">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h3>
          <div className="space-y-3 mb-6">
            {items.map(item => (
              <div key={item._id} className="flex gap-3 items-center">
                <img src={item.thumbnail || item.images?.[0]?.url} alt={item.title}
                  className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{item.title}</p>
                  <p className="text-xs text-gray-500">×{item.qty}</p>
                </div>
                <span className="text-sm font-semibold">${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
            <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-sm text-gray-500"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
            <div className="flex justify-between text-sm text-gray-500"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
}
