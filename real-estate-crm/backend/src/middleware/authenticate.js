const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../utils/AppError');
const cacheService = require('../services/cacheService');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = authHeader.slice(7);
  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    return next(new AppError('Invalid or expired token', 401));
  }

  // Check isActive with a 5-minute Redis cache to avoid a DB call on every request.
  // On deactivation/deletion, the cache entry is explicitly deleted for immediate effect.
  try {
    const cacheKey = `user:active:${decoded.id}`;
    let isActive;

    const cached = await cacheService.get(cacheKey);
    if (cached !== null) {
      // Treat missing/undefined as active; only explicit false blocks
      isActive = cached.isActive !== false;
    } else {
      const user = await User.findById(decoded.id).select('isActive').lean();
      // Treat undefined (pre-isActive documents) as active; only explicit false blocks
      isActive = user ? user.isActive !== false : false;
      await cacheService.set(cacheKey, { isActive }, 300);
    }

    if (!isActive) {
      return next(new AppError('Your account has been deactivated. Contact your admin.', 401));
    }
  } catch {
    // If Redis and DB are unavailable, still allow the request through (fail open)
    // The isActive check is a secondary safeguard; the JWT signature is the primary one.
  }

  req.user = { id: decoded.id, role: decoded.role };
  next();
};

module.exports = authenticate;
