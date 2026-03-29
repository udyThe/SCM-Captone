import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
};

// Product endpoints
export const productAPI = {
  createProduct: (data) => api.post('/products', data),
  getAllProducts: (params) => api.get('/products', { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),
};

// Shipment endpoints
export const shipmentAPI = {
  createShipment: (data) => api.post('/shipments', data),
  getAllShipments: (params) => api.get('/shipments', { params }),
  getShipment: (id) => api.get(`/shipments/${id}`),
  updateShipmentStatus: (id, data) => api.put(`/shipments/${id}/status`, data),
};

// Blockchain endpoints
export const blockchainAPI = {
  getBlockchain: () => api.get('/blockchain/chain'),
  validateBlockchain: () => api.post('/blockchain/validate'),
  getTransactions: (params) => api.get('/blockchain/transactions', { params }),
  getStatus: () => api.get('/blockchain/status'),
  tamperDemo: () => api.post('/blockchain/tamper-demo'),
  restoreBlockchain: () => api.post('/blockchain/restore'),
};

export default api;
