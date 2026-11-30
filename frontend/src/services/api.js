// frontend/src/services/api.js
// Centralized REST API Service for The Sweet Cup
// Connects React frontend directly to pure Node.js backend & MongoDB

const RAW_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = RAW_API_URL
  ? RAW_API_URL.endsWith('/api')
    ? RAW_API_URL
    : `${RAW_API_URL}/api`
  : '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('tsc_user_token') || localStorage.getItem('tsc_admin_token');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {})
    }
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMsg = data.error || data.message || `Request failed with status ${res.status}`;
      throw new Error(errorMsg);
    }

    return data;
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Public Products & Categories
  getProducts: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, val);
      }
    });
    const qs = searchParams.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },

  getProductById: (id) => request(`/products/${id}`),

  getCategories: () => request('/categories'),

  // Customer Authentication & Account
  register: (customerData) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(customerData)
    }),

  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),

  adminLogin: (credentials) =>
    request('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),

  logout: () =>
    request('/auth/logout', {
      method: 'POST'
    }),

  forgotPassword: (email, redirectTo) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email, redirectTo })
    }),

  resetPassword: (payload) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getMe: () => request('/auth/me'),

  // Customer Orders (Account-based checkout)
  createOrder: (orderData) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    }),

  getCustomerOrders: () => request('/customer/orders'),

  getOrderById: (id) => request(`/orders/${id}`),

  // Admin Categories
  createCategory: (data) =>
    request('/categories', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateCategory: (id, data) =>
    request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  deleteCategory: (id) =>
    request(`/categories/${id}`, {
      method: 'DELETE'
    }),

  // Admin Inventory & Products
  getInventory: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, val);
      }
    });
    const qs = searchParams.toString();
    return request(`/inventory${qs ? `?${qs}` : ''}`);
  },

  getStockAlerts: () => request('/inventory/alerts'),

  updateStock: (id, quantity) =>
    request(`/inventory/${id}/stock`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    }),

  createProduct: (data) =>
    request('/products', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateProduct: (id, data) =>
    request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  deleteProduct: (id) =>
    request(`/products/${id}`, {
      method: 'DELETE'
    }),

  // Admin Orders
  getOrders: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, val);
      }
    });
    const qs = searchParams.toString();
    return request(`/orders${qs ? `?${qs}` : ''}`);
  },

  updateOrderStatus: (id, order_status) =>
    request(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ order_status })
    }),

  // Admin Analytics
  getAnalytics: () => request('/analytics'),

  // Admin POS Billing
  createBill: (billData) =>
    request('/billing', {
      method: 'POST',
      body: JSON.stringify(billData)
    }),

  getBills: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, val);
      }
    });
    const qs = searchParams.toString();
    return request(`/billing${qs ? `?${qs}` : ''}`);
  },

  getBillById: (id) => request(`/billing/${id}`),

  // Image Upload & Deletion
  uploadImage: (uploadPayload) =>
    request('/upload', {
      method: 'POST',
      body: JSON.stringify(uploadPayload)
    }),

  deleteImage: (image_url) =>
    request('/upload', {
      method: 'DELETE',
      body: JSON.stringify({ image_url })
    })
};
