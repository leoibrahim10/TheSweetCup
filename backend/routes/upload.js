// backend/routes/upload.js
const uploadController = require('../controllers/uploadController');
const { requireAdmin } = require('../middleware/auth');

function registerUploadRoutes(router) {
  router.post('/api/upload', requireAdmin, uploadController.uploadImage);
  router.delete('/api/upload', requireAdmin, uploadController.deleteImage);
}

module.exports = registerUploadRoutes;
