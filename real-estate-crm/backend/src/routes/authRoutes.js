const express = require('express');
const router = express.Router();
const { controller, validateBootstrap, validateLogin, validateChangePassword } = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const { loginLimiter, bootstrapLimiter } = require('../middleware/rateLimiter');

// One-time setup: creates the first admin (blocked once any admin exists)
router.post('/bootstrap', bootstrapLimiter, validateBootstrap, controller.bootstrap.bind(controller));

// Login — rate limited
router.post('/login', loginLimiter, validateLogin, controller.login.bind(controller));

// Protected
router.get('/me', authenticate, controller.me.bind(controller));
router.put('/change-password', authenticate, validateChangePassword, controller.changePassword.bind(controller));

module.exports = router;
