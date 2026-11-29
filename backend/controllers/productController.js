// backend/controllers/productController.js
const dataService = require('../services/dataService');
const { sendJson, sendError } = require('../utils/response');

async function getProducts(req, res) {
  try {
    const { category_id, search, sort, is_active, stock } = req.query || {};
    const products = await dataService.getProducts({
      category_id,
      search,
      sort,
      is_active,
      stock
    });
    return sendJson(res, 200, { success: true, count: products.length, products });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = await dataService.getProductById(id);
    if (!product) return sendError(res, 404, 'Product not found.');
    return sendJson(res, 200, { success: true, product });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function createProduct(req, res) {
  try {
    const {
      category_id,
      name,
      description,
      price,
      discounted_price,
      quantity,
      images,
      is_featured,
      is_best_seller
    } = req.body || {};

    if (!name || !name.trim()) {
      return sendError(res, 400, 'Product name is required.');
    }
    if (price === undefined || isNaN(parseFloat(price)) || parseFloat(price) < 0) {
      return sendError(res, 400, 'Valid non-negative price is required.');
    }
    if (
      discounted_price !== undefined &&
      discounted_price !== null &&
      discounted_price !== '' &&
      (isNaN(parseFloat(discounted_price)) ||
        parseFloat(discounted_price) < 0 ||
        parseFloat(discounted_price) >= parseFloat(price))
    ) {
      return sendError(res, 400, 'Discounted price must be non-negative and less than the regular price.');
    }
    if (quantity === undefined || isNaN(parseInt(quantity, 10)) || parseInt(quantity, 10) < 0) {
      return sendError(res, 400, 'Valid non-negative quantity is required.');
    }
    if (!category_id) {
      return sendError(res, 400, 'Category selection is required.');
    }

    const product = await dataService.createProduct({
      category_id,
      name,
      description,
      price,
      discounted_price,
      quantity,
      images,
      is_featured,
      is_best_seller
    });

    return sendJson(res, 201, { success: true, product });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body || {};
    const updated = await dataService.updateProduct(id, updates);
    return sendJson(res, 200, { success: true, product: updated });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const result = await dataService.deleteProduct(id);
    return sendJson(res, 200, result);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
