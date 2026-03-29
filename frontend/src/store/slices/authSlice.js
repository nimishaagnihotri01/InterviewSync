import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { authService } from '../../services/authService';
import {
  clearStoredSession,
  getStoredSession,
  storeSession,
} from '../../utils/storage';

const getApiErrorMessage = (error, fallback) => {
  const details = error.response?.data?.details;

  if (Array.isArray(details) && details.length > 0) {
    const first = details[0];
    if (typeof first === 'string') {
      return first;
    }
    if (first?.msg) {
      return first.msg;
    }
  }

  return error.response?.data?.message || error.message || fallback;
};

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const session = await authService.login(payload);
      storeSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Login failed'));
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const session = await authService.register(payload);
      storeSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Signup failed'));
    }
  },
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/currentUser',
  async (_payload, { rejectWithValue }) => {
    try {
      const user = await authService.getCurrentUser();
      const session = getStoredSession();
      const nextSession = { user, tokens: session?.tokens ?? null };
      storeSession(nextSession);
      return nextSession;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Session refresh failed'));
    }
  },
);

const storedSession = getStoredSession();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedSession?.user ?? null,
    tokens: storedSession?.tokens ?? null,
    status: 'idle',
    error: null,
    initialized: false,
  },
  reducers: {
    hydrateSession(state) {
      const session = getStoredSession();
      state.user = session?.user ?? null;
      state.tokens = session?.tokens ?? null;
      state.initialized = !session?.tokens?.accessToken;
    },
    logoutLocal(state) {
      clearStoredSession();
      state.user = null;
      state.tokens = null;
      state.status = 'idle';
      state.error = null;
      state.initialized = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
        state.initialized = true;
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        clearStoredSession();
        state.user = null;
        state.tokens = null;
        state.status = 'failed';
        state.initialized = true;
      });
  },
});

export const { hydrateSession, logoutLocal } = authSlice.actions;
export default authSlice.reducer;
