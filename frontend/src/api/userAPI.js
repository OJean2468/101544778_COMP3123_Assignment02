import axiosInstance from './axiosInstance';

const USER_API = '/api/v1/user';
const JWT_KEY = process.env.REACT_APP_JWT_KEY || 'jwt_token';
const USER_STATE_KEY = 'user_state';

export const userAPI = {
  signup: async (userData) => {
    try {
      const response = await axiosInstance.post(`${USER_API}/signup`, userData);
      return response.data;
    } catch (error) {
      const errorData = error.response?.data || { status: false, message: 'Signup failed' };
      errorData.statusCode = error.response?.status;
      throw errorData;
    }
  },

  login: async (credentials) => {
    try {
      const response = await axiosInstance.post(`${USER_API}/login`, credentials);
      if (response.data.jwt_token) {
        // Store JWT token
        localStorage.setItem(JWT_KEY, response.data.jwt_token);

        // Store user state (username, email, etc.)
        if (response.data.user) {
          localStorage.setItem(USER_STATE_KEY, JSON.stringify(response.data.user));
        }
      }
      return response.data;
    } catch (error) {
      const errorData = error.response?.data || { status: false, message: 'Login failed' };
      errorData.statusCode = error.response?.status;
      throw errorData;
    }
  },

  logout: () => {
    // Clear JWT token
    localStorage.removeItem(JWT_KEY);

    // Clear user state
    localStorage.removeItem(USER_STATE_KEY);

    // Clear any other sensitive data
    sessionStorage.clear();

    // Clear Authorization header
    delete axiosInstance.defaults.headers.common['Authorization'];
  },

  getToken: () => {
    return localStorage.getItem(JWT_KEY);
  },

  isAuthenticated: () => {
    return !!localStorage.getItem(JWT_KEY);
  },

  getUserState: () => {
    const state = localStorage.getItem(USER_STATE_KEY);
    return state ? JSON.parse(state) : null;
  },

  setUserState: (userData) => {
    if (userData) {
      localStorage.setItem(USER_STATE_KEY, JSON.stringify(userData));
    }
  },

  clearAllData: () => {
    // Complete data cleanup
    localStorage.clear();
    sessionStorage.clear();
    delete axiosInstance.defaults.headers.common['Authorization'];
  }
};
