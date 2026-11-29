// backend/routes/analytics.js
const analyticsController = require('../controllers/analyticsController');
const { requireAdmin } = require('../middleware/auth');

function registerAnalyticsRoutes(router) {
  router.get('/api/analytics', requireAdmin, analyticsController.getAnalytics);
  router.get('/api/analytics/daily', requireAdmin, analyticsController.getDailySales);
  router.get('/api/analytics/weekly', requireAdmin, analyticsController.getWeeklySales);
  router.get('/api/analytics/monthly', requireAdmin, analyticsController.getMonthlySales);
  router.get('/api/analytics/best-sellers', requireAdmin, analyticsController.getBestSellers);
}

module.exports = registerAnalyticsRoutes;
