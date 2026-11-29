// backend/controllers/analyticsController.js
const dataService = require('../services/dataService');
const { sendJson, sendError } = require('../utils/response');

async function getAnalytics(req, res) {
  try {
    const analytics = await dataService.getAnalytics();
    return sendJson(res, 200, { success: true, analytics });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getDailySales(req, res) {
  try {
    const analytics = await dataService.getAnalytics();
    return sendJson(res, 200, {
      success: true,
      daily_sales: analytics.daily_trends,
      today_sales: analytics.overview.today_sales
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getWeeklySales(req, res) {
  try {
    const analytics = await dataService.getAnalytics();
    return sendJson(res, 200, {
      success: true,
      weekly_sales: analytics.overview.weekly_sales
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getMonthlySales(req, res) {
  try {
    const analytics = await dataService.getAnalytics();
    return sendJson(res, 200, {
      success: true,
      monthly_sales: analytics.overview.monthly_sales
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getBestSellers(req, res) {
  try {
    const analytics = await dataService.getAnalytics();
    return sendJson(res, 200, {
      success: true,
      best_sellers: analytics.best_sellers
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

module.exports = {
  getAnalytics,
  getDailySales,
  getWeeklySales,
  getMonthlySales,
  getBestSellers
};
