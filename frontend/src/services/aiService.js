import { apiClient } from './apiClient';

export const aiService = {
  generateQuestions: async (payload) => {
    const { data } = await apiClient.post('/ai/questions', payload);
    return data.data;
  },
  getHint: async (payload) => {
    const { data } = await apiClient.post('/ai/hint', payload);
    return data.data;
  },
  analyzeCode: async (payload) => {
    const { data } = await apiClient.post('/ai/analyze', payload);
    return data.data;
  },
  askCoach: async (payload) => {
    const { data } = await apiClient.post('/ai/coach', payload);
    return data.data;
  },
};
