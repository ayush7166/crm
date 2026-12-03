const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authorize = require('../middleware/authorize');

// Accessible by all authenticated users; agents see the same global stats as admins.
// Future: once assignedAgent is a User ref, filter by agent ID inside dashboardService.
router.get('/stats', authorize('admin', 'agent'), dashboardController.getStats.bind(dashboardController));

module.exports = router;
