import axiosInstance from './axiosInstance';
import axios from 'axios';

const EMP_API = '/api/v1/emp/employees';

// Create a separate axios instance for file uploads without default Content-Type
const uploadInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  timeout: 10000
});

// Add auth interceptor to upload instance
uploadInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(process.env.REACT_APP_JWT_KEY || 'jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const employeeAPI = {
  getAll: async () => {
    try {
      const response = await axiosInstance.get(`${EMP_API}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { status: false, message: 'Failed to fetch employees' };
    }
  },

  getById: async (employeeId) => {
    try {
      const response = await axiosInstance.get(`${EMP_API}/${employeeId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { status: false, message: 'Failed to fetch employee' };
    }
  },

  create: async (employeeData) => {
    try {
      const formData = new FormData();

      Object.keys(employeeData).forEach((key) => {
        if (key !== 'profile_picture') {
          formData.append(key, employeeData[key]);
        }
      });

      if (employeeData.profile_picture) {
        formData.append('profile_picture', employeeData.profile_picture);
      }

      const response = await uploadInstance.post(`${EMP_API}`, formData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { status: false, message: 'Failed to create employee' };
    }
  },

  update: async (employeeId, employeeData) => {
    try {
      const formData = new FormData();

      Object.keys(employeeData).forEach((key) => {
        if (key !== 'profile_picture' && key !== '_id') {
          formData.append(key, employeeData[key]);
        }
      });

      if (employeeData.profile_picture instanceof File) {
        formData.append('profile_picture', employeeData.profile_picture);
      }

      const response = await uploadInstance.put(`${EMP_API}/${employeeId}`, formData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { status: false, message: 'Failed to update employee' };
    }
  },

  delete: async (employeeId) => {
    try {
      const response = await axiosInstance.delete(`${EMP_API}`, {
        params: { eid: employeeId }
      });
      return response.data || { status: true, message: 'Employee deleted successfully' };
    } catch (error) {
      throw error.response?.data || { status: false, message: 'Failed to delete employee' };
    }
  },

  search: async (searchParams) => {
    try {
      const params = new URLSearchParams();
      if (searchParams.department) params.append('department', searchParams.department);
      if (searchParams.position) params.append('position', searchParams.position);

      const response = await axiosInstance.get(`${EMP_API}/search`, { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { status: false, message: 'Failed to search employees' };
    }
  }
};
