// backend/routes/auth.js
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

function registerAuthRoutes(router) {
  // Customer & General Auth
  router.post('/api/auth/register', authController.register);
  router.post('/api/auth/login', authController.login);
  router.post('/api/auth/admin/login', authController.adminLogin);
  router.post('/api/auth/logout', authController.logout);
  router.post('/api/auth/forgot-password', authController.forgotPassword);
  router.post('/api/auth/reset-password', authController.resetPassword);
  router.get('/api/auth/me', requireAuth, authController.getMe);
}

module.exports = registerAuthRoutes;
