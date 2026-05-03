const jwt = require('jsonwebtoken');

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

const generateRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET + '_refresh', { expiresIn: '30d' });

module.exports = { generateToken, generateRefreshToken };
