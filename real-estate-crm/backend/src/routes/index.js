const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const authRoutes = require('./authRoutes');
const leadRoutes = require('./leadRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const userRoutes = require('./userRoutes');

// Public: auth (login, bootstrap, change-password all handled internally)
router.use('/auth', authRoutes);

// All routes below require a valid JWT
router.use(authenticate);
router.use('/leads', leadRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);

module.exports = router;
