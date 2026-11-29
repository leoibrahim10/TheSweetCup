// backend/routes/inventory.js
const inventoryController = require('../controllers/inventoryController');
const { requireAdmin } = require('../middleware/auth');

function registerInventoryRoutes(router) {
  router.get('/api/inventory/alerts', requireAdmin, inventoryController.getStockAlerts);
  router.get('/api/inventory', requireAdmin, inventoryController.getInventory);
  router.put('/api/inventory/:id/stock', requireAdmin, inventoryController.updateStock);
}

module.exports = registerInventoryRoutes;
