// Admin API service functions
import axios from 'axios';

const API_BASE = 'http://localhost:8080/api';

const getAdminToken = () => localStorage.getItem('adminToken');

const getAuthHeaders = () => ({
  Authorization: `Bearer ${getAdminToken()}`
});

// Admin authentication
export const adminLogin = async (email, password) => {
  const res = await axios.post(`${API_BASE}/auth/admin/login`, { email, password });
  return res.data;
};

// Driver management
export const getAllDrivers = async () => {
  const res = await axios.get(`${API_BASE}/admin/drivers`, { headers: getAuthHeaders() });
  return res.data;
};

export const addDriver = async (driverData) => {
  const res = await axios.post(`${API_BASE}/admin/drivers`, driverData, { headers: getAuthHeaders() });
  return res.data;
};

export const freeDriver = async (driverId) => {
  const res = await axios.put(`${API_BASE}/admin/drivers/${driverId}/free`, {}, { headers: getAuthHeaders() });
  return res.data;
};

// Statistics
export const getAdminStats = async () => {
  const res = await axios.get(`${API_BASE}/admin/stats`, { headers: getAuthHeaders() });
  return res.data;
};

// Utility function to check if admin is authenticated
export const isAdminAuthenticated = () => {
  const token = getAdminToken();
  return !!token;
};

// Utility function to logout admin
export const adminLogout = () => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminRole');
};
