import axios from 'axios';
import { parseError, shouldRedirectToLogin } from '../utils/errorParser';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT || '10000', 10);

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(process.env.REACT_APP_JWT_KEY || 'jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Check if should redirect to login (401 Unauthorized)
    if (shouldRedirectToLogin(error)) {
      localStorage.removeItem(process.env.REACT_APP_JWT_KEY || 'jwt_token');
      localStorage.removeItem('user_state');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // Parse error into user-friendly message
    const userMessage = parseError(error);

    // Create custom error with user-friendly message
    const customError = new Error(userMessage);
    customError.originalError = error;
    customError.status = error.response?.status;

    return Promise.reject(customError);
  }
);

export default axiosInstance;
