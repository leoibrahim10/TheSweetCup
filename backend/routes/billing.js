// backend/routes/billing.js
const billingController = require('../controllers/billingController');
const { requireAdmin } = require('../middleware/auth');

function registerBillingRoutes(router) {
  router.post('/api/billing', requireAdmin, billingController.createBill);
  router.get('/api/billing', requireAdmin, billingController.getBills);
  router.get('/api/billing/:id', requireAdmin, billingController.getBillById);
}

module.exports = registerBillingRoutes;
