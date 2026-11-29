// backend/controllers/authController.js
const dataService = require('../services/dataService');
const { sendJson, sendError } = require('../utils/response');

// Customer Registration
async function register(req, res) {
  try {
    const { email, password, full_name, phone } = req.body || {};

    if (!email || !email.includes('@')) {
      return sendError(res, 400, 'A valid email address is required.');
    }
    if (!password || password.length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters long.');
    }
    if (!full_name || !full_name.trim()) {
      return sendError(res, 400, 'Full name is required.');
    }

    const result = await dataService.registerCustomer(
      email.trim(),
      password,
      full_name.trim(),
      phone ? phone.trim() : ''
    );

    return sendJson(res, 201, {
      success: true,
      message: 'Account created successfully! Welcome to The Sweet Cup.',
      user: result.user,
      token: result.token
    });
  } catch (err) {
    return sendError(res, 400, err.message);
  }
}

// User / Customer Login
async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const result = await dataService.loginWithSupabase(email.trim(), password);

    return sendJson(res, 200, {
      success: true,
      message: `Welcome back, ${result.user.full_name}!`,
      user: result.user,
      token: result.token
    });
  } catch (err) {
    return sendError(res, 401, err.message || 'Invalid email or password.');
  }
}

// Admin Specific Login (Ensures user has admin role)
async function adminLogin(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const result = await dataService.loginWithSupabase(email.trim(), password);

    if (result.user.role !== 'admin') {
      return sendError(res, 403, 'Forbidden: This account does not possess administrator privileges.');
    }

    return sendJson(res, 200, {
      success: true,
      message: 'Administrator authenticated successfully.',
      user: result.user,
      token: result.token
    });
  } catch (err) {
    return sendError(res, 401, err.message || 'Invalid administrator credentials.');
  }
}

async function logout(req, res) {
  return sendJson(res, 200, {
    success: true,
    message: 'Logged out successfully.'
  });
}

async function getMe(req, res) {
  return sendJson(res, 200, {
    success: true,
    user: req.user
  });
}

// Forgot Password - sends Supabase password reset email
async function forgotPassword(req, res) {
  try {
    const { email, redirectTo } = req.body || {};
    if (!email || !email.includes('@')) {
      return sendError(res, 400, 'Please provide a valid email address.');
    }

    const origin = req.headers.origin || process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetRedirect = redirectTo || `${origin.replace(/\/$/, '')}/reset-password`;

    await dataService.forgotPassword(email.trim(), resetRedirect);

    return sendJson(res, 200, {
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent.'
    });
  } catch (err) {
    return sendError(res, 400, err.message || 'Unable to process password reset request.');
  }
}

// Reset Password - verifies recovery token and updates password
async function resetPassword(req, res) {
  try {
    const { access_token, token_hash, new_password } = req.body || {};
    if (!access_token && !token_hash) {
      return sendError(res, 400, 'Password reset token is missing or expired.');
    }
    if (!new_password || new_password.length < 6) {
      return sendError(res, 400, 'New password must be at least 6 characters long.');
    }

    await dataService.resetPassword({
      accessToken: access_token,
      tokenHash: token_hash,
      newPassword: new_password
    });

    return sendJson(res, 200, {
      success: true,
      message: 'Your password has been updated successfully. You can now sign in.'
    });
  } catch (err) {
    return sendError(res, 400, err.message || 'Failed to reset password. The link may have expired.');
  }
}

module.exports = {
  register,
  login,
  adminLogin,
  logout,
  getMe,
  forgotPassword,
  resetPassword
};
