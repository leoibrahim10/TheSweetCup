// backend/controllers/inventoryController.js
const dataService = require('../services/dataService');
const { sendJson, sendError } = require('../utils/response');

async function getInventory(req, res) {
  try {
    const { category_id, search, sort, stock, is_active } = req.query || {};
    const inventory = await dataService.getProducts({
      category_id,
      search,
      sort: sort || 'newest',
      is_active: is_active !== undefined ? is_active : 'all',
      stock
    });
    return sendJson(res, 200, { success: true, count: inventory.length, inventory });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function updateStock(req, res) {
  try {
    const { id } = req.params;
    const { quantity } = req.body || {};
    if (quantity === undefined || isNaN(parseInt(quantity, 10)) || parseInt(quantity, 10) < 0) {
      return sendError(res, 400, 'Please provide a valid non-negative quantity.');
    }

    const updated = await dataService.updateStock(id, quantity);
    return sendJson(res, 200, { success: true, product: updated });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

async function getStockAlerts(req, res) {
  try {
    const alerts = await dataService.getStockAlerts();
    return sendJson(res, 200, { success: true, ...alerts });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

module.exports = {
  getInventory,
  updateStock,
  getStockAlerts
};
