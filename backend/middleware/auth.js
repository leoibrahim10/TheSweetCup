// backend/middleware/auth.js
// Authentication and Authorization middleware using JWT + MongoDB

const { getDb, isMongoConfigured, COLLECTIONS } = require('../config/mongodb');
const { verifyToken } = require('../utils/security');
const { sendError } = require('../utils/response');

async function resolveAuthenticatedUser(req, res) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, 401, 'Authentication required. Please sign in to your account.');
    return null;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    sendError(res, 401, 'Invalid authorization token format.');
    return null;
  }

  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) {
    sendError(res, 401, 'Session expired or invalid. Please sign in again.');
    return null;
  }

  if (!isMongoConfigured()) {
    sendError(res, 503, 'Database service is currently unconfigured. Please contact support.');
    return null;
  }

  const db = await getDb();
  const profile = await db
    .collection(COLLECTIONS.USERS)
    .findOne(
      { id: decoded.id },
      { projection: { _id: 0, id: 1, full_name: 1, email: 1, phone: 1, role: 1 } }
    );

  if (!profile) {
    sendError(res, 401, 'Session expired or invalid. Please sign in again.');
    return null;
  }

  return { token, profile };
}

// Middleware: Requires any authenticated user (Customer or Admin)
async function requireAuth(req, res, next) {
  try {
    const resolved = await resolveAuthenticatedUser(req, res);
    if (!resolved) return;

    req.user = {
      id: resolved.profile.id,
      email: resolved.profile.email,
      full_name: resolved.profile.full_name || 'Customer',
      phone: resolved.profile.phone || '',
      role: resolved.profile.role || 'customer'
    };
    req.token = resolved.token;
    next();
  } catch (err) {
    console.error('requireAuth middleware error:', err);
    return sendError(res, 401, 'Authentication failed.');
  }
}

// Middleware: Requires authenticated Administrator
async function requireAdmin(req, res, next) {
  try {
    const resolved = await resolveAuthenticatedUser(req, res);
    if (!resolved) return;

    if (resolved.profile.role !== 'admin') {
      return sendError(res, 403, 'Forbidden: Administrator privileges required.');
    }

    req.user = {
      id: resolved.profile.id,
      email: resolved.profile.email,
      full_name: resolved.profile.full_name || 'Admin',
      phone: resolved.profile.phone || '',
      role: 'admin'
    };
    req.token = resolved.token;
    next();
  } catch (err) {
    console.error('requireAdmin middleware error:', err);
    return sendError(res, 403, 'Access denied.');
  }
}

module.exports = {
  requireAuth,
  requireAdmin
};
