const dashboardService = require('../services/dashboardService');
const cacheService = require('../services/cacheService');

const CACHE_KEY = 'dashboard:stats';
const CACHE_TTL = 60; // seconds

class DashboardController {
  async getStats(req, res, next) {
    try {
      const cached = await cacheService.get(CACHE_KEY);
      if (cached) {
        return res.json({ success: true, data: cached, cached: true });
      }

      const stats = await dashboardService.getStats(req.user);
      await cacheService.set(CACHE_KEY, stats, CACHE_TTL);
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
