// backend/controllers/categoryController.js
const dataService = require('../services/dataService');
const { sendJson, sendError } = require('../utils/response');

async function getCategories(req, res) {
  try {
    const categories = await dataService.getCategories();
    return sendJson(res, 200, { success: true, categories });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getCategoryById(req, res) {
  try {
    const { id } = req.params;
    const category = await dataService.getCategoryById(id);
    if (!category) return sendError(res, 404, 'Category not found');
    return sendJson(res, 200, { success: true, category });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function createCategory(req, res) {
  try {
    const { name, description, image_url } = req.body || {};
    if (!name || !name.trim()) {
      return sendError(res, 400, 'Category name is required');
    }
    const category = await dataService.createCategory({
      name,
      description,
      image_url
    });
    return sendJson(res, 201, { success: true, category });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body || {};
    const updated = await dataService.updateCategory(id, updates);
    return sendJson(res, 200, { success: true, category: updated });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    await dataService.deleteCategory(id);
    return sendJson(res, 200, { success: true, message: 'Category deleted successfully' });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
