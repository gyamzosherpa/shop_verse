const asyncHandler = require('express-async-handler');
const https = require('https');

// @desc    AI chatbot message
// @route   POST /api/chat/ai
// @access  Public
const aiChat = asyncHandler(async (req, res) => {
  const { message, history = [] } = req.body;

  const messages = [
    ...history.slice(-10), // keep last 10 turns for context
    { role: 'user', content: message },
  ];

  const body = JSON.stringify({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    system:
      'You are a helpful customer support assistant for an e-commerce store. ' +
      'Help customers with product questions, order status, returns, and general inquiries. ' +
      'Be concise, friendly, and professional. ' +
      'If you cannot resolve the issue, offer to connect the customer to a live agent.',
    messages,
  });

  const options = {
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
  };

  const apiRes = await new Promise((resolve, reject) => {
    const req = https.request(options, (r) => {
      let data = '';
      r.on('data', chunk => { data += chunk; });
      r.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });

  const reply = apiRes.content?.[0]?.text || "I'm sorry, I couldn't process that. Please try again.";
  const escalate = reply.toLowerCase().includes('live agent') || reply.toLowerCase().includes('connect you');

  res.json({ success: true, reply, escalate });
});

module.exports = { aiChat };
