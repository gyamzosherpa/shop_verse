const asyncHandler = require('express-async-handler');
const Stripe = require('stripe');
const { Order } = require('../models/index');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Create Stripe PaymentIntent
// @route   POST /api/payments/create-intent
// @access  Private
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorised');
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.totalPrice * 100), // cents
    currency: 'usd',
    metadata: { orderId: order._id.toString(), userId: req.user._id.toString() },
  });

  res.json({ success: true, clientSecret: paymentIntent.client_secret });
});

// @desc    Stripe webhook — mark order as paid
// @route   POST /api/payments/webhook
// @access  Stripe
const stripeWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  if (event.type === 'payment_intent.succeeded') {
    const { orderId } = event.data.object.metadata;
    await Order.findByIdAndUpdate(orderId, {
      isPaid: true, paidAt: Date.now(), status: 'confirmed',
      paymentResult: {
        id: event.data.object.id,
        status: event.data.object.status,
        update_time: new Date().toISOString(),
      },
    });
  }

  res.json({ received: true });
});

module.exports = { createPaymentIntent, stripeWebhook };
