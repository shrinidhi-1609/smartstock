import axios from 'axios';

const API_BASE_URL = `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===== PRODUCTS =====
export const productAPI = {
  getAll: (businessType, ownerId, branchName) => api.get(
    `/products?businessType=${encodeURIComponent(businessType)}` +
    `${ownerId ? `&ownerId=${ownerId}` : ""}` +
    `${branchName ? `&branchName=${encodeURIComponent(branchName)}` : ""}`
  ),
  getById: (id) => api.get(`/products/${id}`),
  getLowStock: (businessType) => api.get(`/products/low-stock?businessType=${encodeURIComponent(businessType)}`),
  create: (data, staffId, staffName) => api.post(
    `/products${staffId ? `?staffId=${staffId}&staffName=${encodeURIComponent(staffName || "Admin")}` : ""}`,
    data
  ),
  update: (id, data, staffId, staffName) => api.put(
    `/products/${id}${staffId ? `?staffId=${staffId}&staffName=${encodeURIComponent(staffName || "Admin")}` : ""}`,
    data
  ),
  delete: (id, staffId, staffName) => api.delete(
    `/products/${id}${staffId ? `?staffId=${staffId}&staffName=${encodeURIComponent(staffName || "Admin")}` : ""}`
  ),
};

// ===== CATEGORIES =====
export const categoryAPI = {
  getAll: (businessType) => api.get(`/categories?businessType=${encodeURIComponent(businessType)}`),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// ===== SUPPLIERS =====
export const supplierAPI = {
  getAll: () => api.get('/suppliers'),
  getById: (id) => api.get(`/suppliers/${id}`),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`),
};

// ===== SALES =====
export const salesAPI = {
  getAll: () => api.get('/sales'),
  getById: (id) => api.get(`/sales/${id}`),
  create: (data) => api.post('/sales', data),
  delete: (id) => api.delete(`/sales/${id}`),
};

// ===== INVENTORY =====
export const inventoryAPI = {
  getAll: () => api.get('/inventory'),
  getById: (id) => api.get(`/inventory/${id}`),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  getLowStock: () => api.get('/inventory/low-stock'),
};

// ===== ALERTS =====
export const alertAPI = {
  getAll: () => api.get('/alerts'),
  getActive: () => api.get('/alerts/active'),
  resolve: (id) => api.put(`/alerts/${id}/resolve`),
  dismiss: (id) => api.delete(`/alerts/${id}`),
};

// ===== ORDERS =====
export const orderAPI = {
  getAll: (businessType, ownerId) => api.get(`/orders?businessType=${encodeURIComponent(businessType)}${ownerId ? `&ownerId=${ownerId}` : ""}`),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  update: (id, data) => api.put(`/orders/${id}`, data),
  delete: (id) => api.delete(`/orders/${id}`),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
};

// ===== FORECAST =====
export const forecastAPI = {
  getAll: (businessType, window = 3) =>
    api.get(`/forecast/all?businessType=${encodeURIComponent(businessType)}&window=${window}`),
  getByProduct: (id, window = 3) => 
    api.get(`/forecast/product/${id}?window=${window}`),
};

// ===== DEFAULT EXPORT =====
export default api;