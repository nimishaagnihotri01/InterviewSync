import { createSlice } from '@reduxjs/toolkit';

const getInitialDarkMode = () => localStorage.getItem('interviewsync.darkMode') !== 'false';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: getInitialDarkMode(),
    sidebarOpen: true,
  },
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem('interviewsync.darkMode', String(state.darkMode));
    },
    setSidebarOpen(state, action) {
      state.sidebarOpen = action.payload;
    },
  },
});

export const { toggleDarkMode, setSidebarOpen } = uiSlice.actions;
export default uiSlice.reducer;
