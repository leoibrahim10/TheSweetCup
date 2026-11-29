// backend/controllers/billingController.js
// Admin POS Billing Controller
const dataService = require('../services/dataService');
const { sendJson, sendError } = require('../utils/response');

const POS_ENABLED = process.env.ENABLE_POS !== 'false';

function ensurePosEnabled(res) {
  if (!POS_ENABLED) {
    sendError(res, 403, 'POS billing functionality is currently inactive.');
    return false;
  }
  return true;
}

async function createBill(req, res) {
  if (!ensurePosEnabled(res)) return;
  try {
    const {
      customer_name,
      customer_phone,
      items,
      discount_type,
      discount_value,
      amount_received,
      payment_mode
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return sendError(res, 400, 'Bill must contain at least one item');
    }

    const bill = await dataService.createBill({
      customer_name,
      customer_phone,
      items,
      discount_type,
      discount_value,
      amount_received,
      payment_mode,
      cashier_id: req.user?.id || null
    });

    return sendJson(res, 201, {
      success: true,
      message: 'Bill finalized and inventory stock updated successfully.',
      bill
    });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

async function getBills(req, res) {
  if (!ensurePosEnabled(res)) return;
  try {
    const { search, date } = req.query || {};
    const bills = await dataService.getBills({ search, date });
    return sendJson(res, 200, { success: true, count: bills.length, bills });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function getBillById(req, res) {
  if (!ensurePosEnabled(res)) return;
  try {
    const { id } = req.params;
    const bill = await dataService.getBillById(id);
    if (!bill) return sendError(res, 404, 'Bill not found');
    return sendJson(res, 200, { success: true, bill });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

module.exports = {
  createBill,
  getBills,
  getBillById
};
