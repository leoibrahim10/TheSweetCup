// backend/routes/orders.js
const orderController = require('../controllers/orderController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

function registerOrderRoutes(router) {
  // Customer must be authenticated to place an order (Guest checkout prohibited)
  router.post('/api/orders', requireAuth, orderController.createOrder);

  // Customer order history
  router.get('/api/customer/orders', requireAuth, orderController.getCustomerOrders);

  // Order viewing & status
  router.get('/api/orders', requireAuth, orderController.getOrders);
  router.get('/api/orders/:id', requireAuth, orderController.getOrderById);
  router.put('/api/orders/:id/status', requireAdmin, orderController.updateOrderStatus);
}

module.exports = registerOrderRoutes;
