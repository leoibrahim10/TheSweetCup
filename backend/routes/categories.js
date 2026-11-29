// backend/routes/categories.js
const categoryController = require('../controllers/categoryController');
const { requireAdmin } = require('../middleware/auth');

function registerCategoryRoutes(router) {
  router.get('/api/categories', categoryController.getCategories);
  router.get('/api/categories/:id', categoryController.getCategoryById);
  router.post('/api/categories', requireAdmin, categoryController.createCategory);
  router.put('/api/categories/:id', requireAdmin, categoryController.updateCategory);
  router.delete('/api/categories/:id', requireAdmin, categoryController.deleteCategory);
}

module.exports = registerCategoryRoutes;
