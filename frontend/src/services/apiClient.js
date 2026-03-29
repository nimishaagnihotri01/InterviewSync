import axios from 'axios';

import {
  clearStoredSession,
  getStoredSession,
  storeSession,
} from '../utils/storage';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL,
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const session = getStoredSession();

  if (session?.tokens?.accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${session.tokens.accessToken}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const session = getStoredSession();

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      session?.tokens?.refreshToken
    ) {
      originalRequest._retry = true;

      try {
        const { data } = await axios.post(`${baseURL}/auth/refresh`, {
          refreshToken: session.tokens.refreshToken,
        });

        const nextSession = {
          user: data.data.user,
          tokens: data.data.tokens,
        };

        storeSession(nextSession);
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${nextSession.tokens.accessToken}`;

        return apiClient(originalRequest);
      } catch {
        clearStoredSession();
      }
    }

    throw error;
  },
);
