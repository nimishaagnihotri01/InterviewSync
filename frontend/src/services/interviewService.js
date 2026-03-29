import { apiClient } from './apiClient';

export const interviewService = {
  getDashboard: async () => {
    const { data } = await apiClient.get('/users/me/dashboard');
    return data.data;
  },
  getInterviews: async () => {
    const { data } = await apiClient.get('/interviews');
    return data.data;
  },
  createInterview: async (payload) => {
    const { data } = await apiClient.post('/interviews', payload);
    return data.data;
  },
  getInterviewByRoom: async (roomId, inviteToken) => {
    const { data } = await apiClient.get(`/interviews/room/${roomId}`, {
      params: inviteToken ? { invite: inviteToken } : {},
    });
    return data.data;
  },
  updateInterviewStatus: async (id, status) => {
    const { data } = await apiClient.patch(`/interviews/${id}/status`, { status });
    return data.data;
  },
  executeCode: async (payload) => {
    const { data } = await apiClient.post('/code/execute', payload);
    return data.data;
  },
  getEvaluation: async (interviewId) => {
    const { data } = await apiClient.get(`/evaluations/interview/${interviewId}`);
    return data.data;
  },
  submitEvaluation: async (payload) => {
    const { data } = await apiClient.post('/evaluations', payload);
    return data.data;
  },
  getSession: async (interviewId) => {
    const { data } = await apiClient.get(`/sessions/${interviewId}`);
    return data.data;
  },
  uploadRecording: async (interviewId, formData) => {
    const { data } = await apiClient.post(
      `/sessions/${interviewId}/recordings`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    );
    return data.data;
  },
  getAnalytics: async () => {
    const { data } = await apiClient.get('/admin/analytics');
    return data.data;
  },
  getAdminUsers: async () => {
    const { data } = await apiClient.get('/admin/users');
    return data.data;
  },
};
