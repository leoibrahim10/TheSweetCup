// backend/routes/products.js
const productController = require('../controllers/productController');
const { requireAdmin } = require('../middleware/auth');

function registerProductRoutes(router) {
  router.get('/api/products', productController.getProducts);
  router.get('/api/products/:id', productController.getProductById);
  router.post('/api/products', requireAdmin, productController.createProduct);
  router.put('/api/products/:id', requireAdmin, productController.updateProduct);
  router.delete('/api/products/:id', requireAdmin, productController.deleteProduct);
}

module.exports = registerProductRoutes;
