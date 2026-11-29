// backend/middleware/auth.js
// Authentication and Authorization middleware using Supabase Auth

const { supabase, isSupabaseConfigured } = require('../config/supabase');
const { sendError } = require('../utils/response');

// Middleware: Requires any authenticated user (Customer or Admin)
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Authentication required. Please sign in to your account.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return sendError(res, 401, 'Invalid authorization token format.');
    }

    if (!isSupabaseConfigured() || !supabase) {
      return sendError(res, 503, 'Database service is currently unconfigured. Please contact support.');
    }

    // Verify token with Supabase Auth
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return sendError(res, 401, 'Session expired or invalid. Please sign in again.');
    }

    // Fetch user profile from database to get role and full name
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, email, phone, role')
      .eq('id', data.user.id)
      .single();

    req.user = {
      id: data.user.id,
      email: data.user.email,
      full_name: profile?.full_name || data.user.user_metadata?.full_name || 'Customer',
      phone: profile?.phone || data.user.user_metadata?.phone || '',
      role: profile?.role || 'customer'
    };

    req.token = token;
    next();
  } catch (err) {
    console.error('requireAuth middleware error:', err);
    return sendError(res, 401, 'Authentication failed.');
  }
}

// Middleware: Requires authenticated Administrator
async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Administrator authorization required. Please sign in.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return sendError(res, 401, 'Invalid authorization format.');
    }

    if (!isSupabaseConfigured() || !supabase) {
      return sendError(res, 503, 'Database service is unconfigured.');
    }

    // Verify token with Supabase Auth
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return sendError(res, 401, 'Admin session expired or invalid. Please sign in again.');
    }

    // Fetch profile role from database
    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', data.user.id)
      .single();

    if (profileErr || !profile || profile.role !== 'admin') {
      return sendError(res, 403, 'Forbidden: Administrator privileges required.');
    }

    req.user = {
      id: data.user.id,
      email: data.user.email,
      full_name: profile.full_name || 'Admin',
      role: 'admin'
    };

    req.token = token;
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
