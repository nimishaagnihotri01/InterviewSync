import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { apiClient } from '../../services/apiClient';

export const fetchNotifications = createAsyncThunk(
  'notifications/list',
  async () => {
    const { data } = await apiClient.get('/notifications');
    return data.data;
  },
);

export const markNotificationRead = createAsyncThunk(
  'notifications/read',
  async (id) => {
    const { data } = await apiClient.patch(`/notifications/${id}/read`);
    return data.data;
  },
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
  },
  reducers: {
    prependNotification(state, action) {
      state.items.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.items = state.items.map((item) =>
          item._id === action.payload._id ? action.payload : item,
        );
      });
  },
});

export const { prependNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
