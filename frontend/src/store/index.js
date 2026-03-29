import { configureStore } from '@reduxjs/toolkit';

import authReducer from './slices/authSlice';
import interviewReducer from './slices/interviewSlice';
import notificationReducer from './slices/notificationSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    interview: interviewReducer,
    notifications: notificationReducer,
    ui: uiReducer,
  },
});
