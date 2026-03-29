import { apiClient } from './apiClient';

export const authService = {
  login: async (payload) => {
    const { data } = await apiClient.post('/auth/login', payload);
    return data.data;
  },
  register: async (payload) => {
    const { data } = await apiClient.post('/auth/register', payload);
    return data.data;
  },
  getCurrentUser: async () => {
    const { data } = await apiClient.get('/auth/me');
    return data.data;
  },
  logout: async () => {
    await apiClient.post('/auth/logout');
  },
};
