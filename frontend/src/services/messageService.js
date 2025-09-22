import api from './authService';

export const messageService = {
  getMessages: async (page = 1, limit = 50) => {
    const response = await api.get('/messages', {
      params: { page, limit }
    });
    return response.data;
  },

  sendMessage: async (content) => {
    const response = await api.post('/messages', { content });
    return response.data;
  },

  getMyMessages: async (page = 1, limit = 20) => {
    const response = await api.get('/messages/my-messages', {
      params: { page, limit }
    });
    return response.data;
  },

  getFlaggedMessages: async () => {
    const response = await api.get('/messages/flagged');
    return response.data;
  },

  deleteMessage: async (messageId) => {
    const response = await api.delete(`/messages/${messageId}`);
    return response.data;
  },
  clearMyMessages: async () => {
    const response = await api.delete('/messages/my-messages');
    return response.data;
  }
};
