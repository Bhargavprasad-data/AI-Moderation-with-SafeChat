import api from './authService';

export const adminService = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  getFlaggedMessages: async (page = 1, limit = 20, status = 'all', q = '', label = 'all') => {
    const response = await api.get('/admin/flagged-messages', {
      params: { page, limit, status, q, label }
    });
    return response.data;
  },

  reviewMessage: async (messageId, action, notes = '') => {
    const response = await api.post(`/admin/review/${messageId}`, {
      action,
      notes
    });
    return response.data;
  },

  getUsers: async (page = 1, limit = 20) => {
    const response = await api.get('/admin/users', {
      params: { page, limit }
    });
    return response.data;
  },

  muteUser: async (userId, duration = 60, reason = '') => {
    const response = await api.post(`/admin/users/${userId}/mute`, {
      duration,
      reason
    });
    return response.data;
  },

  unmuteUser: async (userId) => {
    const response = await api.post(`/admin/users/${userId}/unmute`);
    return response.data;
  },

  getReports: async (page = 1, limit = 20, status = 'all') => {
    const response = await api.get('/admin/reports', {
      params: { page, limit, status }
    });
    return response.data;
  },
  getAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },
  userAction: async (userId, action, options = {}) => {
    const response = await api.post(`/admin/users/${userId}/action`, { action, ...options });
    return response.data;
  },
  getLogs: async () => {
    const response = await api.get('/admin/logs');
    return response.data;
  },
  exportLogsCsv: async () => {
    const response = await api.get('/admin/logs/export', { responseType: 'blob' });
    return response.data;
  }
};
