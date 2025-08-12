import axios from 'axios';
import Cookies from 'js-cookie';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  withCredentials: true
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

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh token
        const response = await api.post('/auth/refresh');
        const { token } = response.data.data;
        
        localStorage.setItem('token', token);
        originalRequest.headers.Authorization = `Bearer ${token}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data)
};

// Trains API
export const trainsAPI = {
  getAll: (params = {}) => api.get('/trains', { params }),
  search: (params) => api.get('/trains/search', { params }),
  getById: (trainNumber) => api.get(`/trains/${trainNumber}`),
  getRoute: (trainNumber) => api.get(`/trains/${trainNumber}/route`),
  getLive: (trainNumber) => api.get(`/trains/${trainNumber}/live`),
  getAlerts: (trainNumber) => api.get(`/trains/${trainNumber}/alerts`),
  getPopular: (limit = 10) => api.get(`/trains/popular?limit=${limit}`),
  track: (trainNumber) => api.post(`/trains/${trainNumber}/track`)
};

// Users API
export const usersAPI = {
  getFavorites: () => api.get('/users/favorites'),
  addFavorite: (trainData) => api.post('/users/favorites', trainData),
  removeFavorite: (trainNumber) => api.delete(`/users/favorites/${trainNumber}`),
  getHistory: () => api.get('/users/history'),
  getNotifications: () => api.get('/users/notifications'),
  markNotificationRead: (notificationId) => api.put(`/users/notifications/${notificationId}/read`),
  updatePreferences: (preferences) => api.put('/users/preferences', preferences)
};

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications')
};

export default api;
