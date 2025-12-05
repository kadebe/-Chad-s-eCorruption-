import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      // If no token, redirect to login
      if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('Authentication error, redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
       localStorage.removeItem('userId');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userName');
        if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const login = async (formData) => {
  try {
    // Convert FormData to URLSearchParams
    const params = new URLSearchParams();
    params.append('username', formData.get('username') || formData.get('email'));
    params.append('password', formData.get('password'));
    
    const response = await axios.post(`${API_BASE_URL}/token`, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    // Store the token and user data
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('userId', response.data.user_id);
      localStorage.setItem('userName', response.data.user_name);
      localStorage.setItem('userEmail', response.data.user_email);
      localStorage.setItem('userRole', response.data.role);
    }
    
    return response.data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userId');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');
  window.location.href = '/login';
};


export const createUser = (userData) => {
  return api.post('/register/', userData);
};

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Add these to your auth API section
export const resendOTP = (email) => {
  return api.post('/resend-otp/', { email });
};

export const verifyOTP = (verificationData) => {
  return api.post('/verify-otp/', verificationData);
};



// Data API
export const dataAPI = {
  getDataStatus: () => {
    return api.get('/data-status/');
  },
  getDashboardStats: () => {
    return api.get('/dashboard-stats/');
  },

  createTransaction: (txnData) => {
    return api.post('/transactions/', txnData);
  },
  getProcurements: () => {
    return api.get('/procurements/');
  },
  createProcurement: (procurementData) => {
    return api.post('/procurements/', procurementData);
  },
  getProcurement: (id) => {
    return api.get(`/procurements/${id}`);
  },
  updateProcurement: (id, procurementData) => {
    return api.put(`/procurements/${id}`, procurementData);
  },
 getUserTransactions: (userId) => {
    return api.get(`/users/${userId}/transactions/`);
  },
    getFlaggedTransactions: () => {
    return api.get('/auditor/flagged-transactions/');
  },
  getHighRiskProcurements: () => {
    return api.get('/auditor/high-risk-procurements/');
  },
  getAuditorStats: () => {
    return api.get('/auditor/stats/');
  },
    getTransactions: () => {
    return api.get('/transactions/');
  },
  
  
};
// Profile API
export const profileAPI = {
  getProfile: async () => {
    try {
      const response = await api.get('/profile/');
      return response;
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw error;
    }
  },
  
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/profile/', profileData);
      return response.data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },
  
  uploadProfilePicture: async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/profile/picture/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response;
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      throw error;
    }
  },
  
  deleteProfilePicture: async () => {
    try {
      const response = await api.delete('/profile/picture/');
      return response;
    } catch (error) {
      console.error('Error deleting profile picture:', error);
      throw error;
    }
  },
  
  changePassword: async (passwordData) => {
    try {
      const response = await api.put('/profile/password/', passwordData);
      return response;
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  },
  
  changeEmail: async (emailData) => {
    try {
      const response = await api.put('/profile/email/', emailData);
      return response;
    } catch (error) {
      console.error('Error changing email:', error);
      throw error;
    }
  }
};

// Notification API 
export const notificationAPI = {
  getNotifications: async (params = {}) => {
    try {
      const response = await api.get('/notifications/', { params });
      return response;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },
  
  getNotificationStats: async () => {
    try {
      const response = await api.get('/notifications/stats/');
      return response;
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      // Return default stats if API fails
      return {
        data: {
          total: 0,
          unread: 0,
          high_priority: 0,
          action_required: 0
        }
      };
    }
  },
  
  getNotification: async (id) => {
    try {
      const response = await api.get(`/notifications/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching notification:', error);
      throw error;
    }
  },
  
  updateNotification: async (id, updateData) => {
    try {
      const response = await api.put(`/notifications/${id}`, updateData);
      return response;
    } catch (error) {
      console.error('Error updating notification:', error);
      throw error;
    }
  },
  
  createNotification: async (notificationData) => {
    try {
      const response = await api.post('/notifications/', notificationData);
      return response;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },
  
  generateRiskNotifications: async () => {
    try {
      const response = await api.post('/notifications/generate-risk-notifications/');
      return response;
    } catch (error) {
      console.error('Error generating risk notifications:', error);
      throw error;
    }
  },

  submitTransactionReview: async (transactionId, action, feedback = '') => {
    try {
      const response = await api.post('/notifications/submit-review/', {
        transaction_id: transactionId,
        action: action,
        feedback: feedback
      });
      return response;
    } catch (error) {
      console.error('Error submitting transaction review:', error);
      throw error;
    }
  },
  

  // Add this function to create sample notifications
  createSampleNotifications: async () => {
    try {
      const response = await api.post('/notifications/create-sample/');
      return response;
    } catch (error) {
      console.error('Error creating sample notifications:', error);
      throw error;
    }
  }
};


export default api;