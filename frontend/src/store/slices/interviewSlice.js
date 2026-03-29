import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { interviewService } from '../../services/interviewService';

export const fetchDashboard = createAsyncThunk('interview/dashboard', async () =>
  interviewService.getDashboard(),
);

export const fetchInterviews = createAsyncThunk('interview/list', async () =>
  interviewService.getInterviews(),
);

export const createInterview = createAsyncThunk('interview/create', async (payload) =>
  interviewService.createInterview(payload),
);

export const fetchInterviewByRoom = createAsyncThunk(
  'interview/byRoom',
  async ({ roomId, inviteToken }) =>
    interviewService.getInterviewByRoom(roomId, inviteToken),
);

export const executeCode = createAsyncThunk('interview/execute', async (payload) =>
  interviewService.executeCode(payload),
);

export const fetchEvaluation = createAsyncThunk('interview/evaluation', async (id) =>
  interviewService.getEvaluation(id),
);

export const fetchSession = createAsyncThunk('interview/session', async (id) =>
  interviewService.getSession(id),
);

export const fetchAdminAnalytics = createAsyncThunk(
  'interview/adminAnalytics',
  async () => interviewService.getAnalytics(),
);

const interviewSlice = createSlice({
  name: 'interview',
  initialState: {
    dashboard: null,
    interviews: [],
    currentInterview: null,
    evaluation: null,
    session: null,
    analytics: null,
    execution: null,
    status: 'idle',
    executionStatus: 'idle',
  },
  reducers: {
    clearCurrentInterview(state) {
      state.currentInterview = null;
      state.session = null;
      state.evaluation = null;
      state.execution = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.dashboard = action.payload;
      })
      .addCase(fetchInterviews.fulfilled, (state, action) => {
        state.interviews = action.payload;
      })
      .addCase(createInterview.fulfilled, (state, action) => {
        state.interviews.unshift(action.payload);
      })
      .addCase(fetchInterviewByRoom.fulfilled, (state, action) => {
        state.currentInterview = action.payload;
      })
      .addCase(fetchEvaluation.fulfilled, (state, action) => {
        state.evaluation = action.payload;
      })
      .addCase(fetchSession.fulfilled, (state, action) => {
        state.session = action.payload;
      })
      .addCase(fetchAdminAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      })
      .addCase(executeCode.pending, (state) => {
        state.executionStatus = 'loading';
      })
      .addCase(executeCode.fulfilled, (state, action) => {
        state.executionStatus = 'succeeded';
        state.execution = action.payload;
      })
      .addCase(executeCode.rejected, (state) => {
        state.executionStatus = 'failed';
      });
  },
});

export const { clearCurrentInterview } = interviewSlice.actions;
export default interviewSlice.reducer;
