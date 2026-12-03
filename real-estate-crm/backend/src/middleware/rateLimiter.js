const rateLimit = require('express-rate-limit');

// Applied to POST /auth/login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
  skip: () => process.env.NODE_ENV === 'test',
});

// Applied to POST /auth/bootstrap — prevents brute-force attempts
const bootstrapLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many bootstrap attempts. Please try again later.',
  },
});

module.exports = { loginLimiter, bootstrapLimiter };
