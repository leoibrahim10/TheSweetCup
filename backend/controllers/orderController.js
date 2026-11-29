// backend/controllers/orderController.js
const dataService = require('../services/dataService');
const { sendJson, sendError } = require('../utils/response');

// Customer Checkout: Places order linked to authenticated customer account
async function createOrder(req, res) {
  try {
    // req.user is guaranteed by requireAuth middleware
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'Guest checkout is not permitted. Please sign in or register to place your order.');
    }

    const { customer_name, phone, email, delivery_address, items, notes } = req.body || {};

    if (!customer_name || !phone || !email || !delivery_address) {
      return sendError(
        res,
        400,
        'Missing required checkout details: Full Name, Phone, Email, and Delivery Address are mandatory.'
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return sendError(res, 400, 'Your shopping bag is empty. Please add stationery items before checkout.');
    }

    const order = await dataService.createOrder({
      user_id: req.user.id,
      customer_name: customer_name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      delivery_address: delivery_address.trim(),
      items,
      notes: notes ? notes.trim() : ''
    });

    return sendJson(res, 201, {
      success: true,
      message:
        'Thank you! Your order has been placed. Please note that online payment integration is currently on hold. Payment status is PENDING and our team will contact you to coordinate fulfillment.',
      order
    });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

// Admin: Get all orders; Customer: Get own orders
async function getOrders(req, res) {
  try {
    const isAdmin = req.user?.role === 'admin';
    const { status, search } = req.query || {};

    const orders = await dataService.getOrders({
      user_id: isAdmin ? undefined : req.user.id,
      status,
      search,
      isAdmin
    });

    return sendJson(res, 200, { success: true, count: orders.length, orders });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

// Customer: Get own order history
async function getCustomerOrders(req, res) {
  try {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'Please log in to view your orders.');
    }

    const orders = await dataService.getOrders({
      user_id: req.user.id,
      isAdmin: false
    });

    return sendJson(res, 200, { success: true, count: orders.length, orders });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getOrderById(req, res) {
  try {
    const { id } = req.params;
    const isAdmin = req.user?.role === 'admin';
    const requestingUserId = req.user?.id;

    const order = await dataService.getOrderById(id, requestingUserId, isAdmin);
    if (!order) return sendError(res, 404, 'Order not found.');

    return sendJson(res, 200, { success: true, order });
  } catch (err) {
    const statusCode = err.message.includes('Access denied') ? 403 : 500;
    return sendError(res, statusCode, err.message);
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { order_status } = req.body || {};
    if (!order_status) return sendError(res, 400, 'order_status is required.');

    const updated = await dataService.updateOrderStatus(id, order_status);
    return sendJson(res, 200, { success: true, order: updated });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

module.exports = {
  createOrder,
  getOrders,
  getCustomerOrders,
  getOrderById,
  updateOrderStatus
};
