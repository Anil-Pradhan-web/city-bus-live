import axios from "axios";

// Accessing environment variable for API URL or falling back to production Render URL
// Prioritize local development URL for testing new backend features
// Accessing environment variable for API URL or falling back to local
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
export const API_BASE_URL = `${BASE_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add authentication interceptor
api.interceptors.request.use(
  (config) => {
    // Add admin token if available
    const adminToken = localStorage.getItem("adminToken");
    const adminSessionId = localStorage.getItem("adminSessionId");

    if (adminToken) {
      config.headers.Authorization = `Token ${adminToken}`;
    }

    if (adminSessionId) {
      config.headers['X-Session-ID'] = adminSessionId;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for handling auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If 401 Unauthorized, clear auth and redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem("adminAuth");
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminSessionId");
      localStorage.removeItem("adminUser");

      // Only redirect if on admin pages
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
