import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor to add auth token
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    // Handle network errors (backend not running)
    if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
      console.error('Backend server is not running or not accessible');
      console.error('Make sure the backend server is running on http://localhost:5000');
    }
    
    if (error.response?.status === 401) {
      // Only redirect to login if we're not already on login/register pages
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Use a more gentle redirect approach
        setTimeout(() => {
          window.location.href = '/login';
        }, 100);
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  logout: () => api.get('/auth/logout'),
};

export const reportsAPI = {
  upload: (formData) => api.post('/reports/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/reports/my-reports'),
  getById: (id) => api.get(`/reports/${id}`),
  download: (id) => api.get(`/reports/download/${id}`),
  delete: (id) => api.delete(`/reports/${id}`),
};

export const vitalsAPI = {
  add: (vitalData) => api.post('/vitals/add', vitalData),
  getAll: (params = {}) => api.get('/vitals/my-vitals', { params }),
  getTimeline: () => api.get('/vitals/timeline'),
  update: (id, vitalData) => api.put(`/vitals/${id}`, vitalData),
  delete: (id) => api.delete(`/vitals/${id}`),
};

export default api;