// src/services/analyticsApi.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const analyticsApi = {
  // Get dashboard statistics
  getDashboardStats: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/analytics/dashboard-stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get transactions by department
  getTransactionsByDepartment: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/analytics/transactions-by-department`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get monthly trends
  getMonthlyTrends: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/analytics/monthly-trends`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get risk distribution
  getRiskDistribution: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/analytics/risk-distribution`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get status distribution
  getStatusDistribution: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/analytics/status-distribution`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get top transactions
  getTopTransactions: async (limit = 10) => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/analytics/top-transactions`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit }
    });
    return response.data;
  },

  // Get procurement status
  getProcurementStatus: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/analytics/procurement-status`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get fraud analytics
  getFraudAnalytics: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/fraud-analytics`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
};