import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  stats: {
    data: {},
    isDataLoaded: false,
  },
  ongoingSessions: {
    ongoingTests: [],
    ongoingExams: [],
    isDataLoaded: false,
  },
  flaggedQuestions: {
    data: {},
    queryParams: {},
    isDataLoaded: false,
  },
  examDate: null,
};

export const dashboardSlice = createSlice({
  name: "dashboardSlice",
  initialState,
  reducers: {
    setStats: (
      state,
      {
        payload,
      }: PayloadAction<{
        data?: any;
        isDataLoaded?: boolean;
      }>
    ) => {
      console.log(payload, "payload");
      state.stats.data = payload || {};
      state.stats.isDataLoaded = true;
    },
    setOngoingSessions: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload in setOngoingSessions");
      // state.ongoingSessions.data = payload;
      state.ongoingSessions.ongoingTests = payload?.ongoingTests || [];
      state.ongoingSessions.ongoingExams = payload?.ongoingExams || [];
      state.ongoingSessions.isDataLoaded = true;
    },
    setOngoingTests: (state, { payload }: PayloadAction<any>) => {
      const newTest = payload?.data || payload;
      if (newTest) {
        state.ongoingSessions.ongoingTests = [
          newTest,
          ...state.ongoingSessions.ongoingTests,
        ];
      }
      state.ongoingSessions.isDataLoaded = true;
    },
    setOngoingExams: (state, { payload }: PayloadAction<any>) => {
      const newTest = payload?.data || payload;
      if (newTest) {
        state.ongoingSessions.ongoingExams = [
          newTest,
          ...state.ongoingSessions.ongoingExams,
        ];
      }
      state.ongoingSessions.isDataLoaded = true;
    },
    removeOngoingSession: (state, { payload }: PayloadAction<any>) => {
      if (state.ongoingSessions.ongoingTests) {
        state.ongoingSessions.ongoingTests =
          state.ongoingSessions.ongoingTests.filter(
            (session: any) => session._id !== payload
          );
      }
    },

    clearDashboardStats: (state) => {
      state.stats = initialState.stats;
    },
    setFlaggedQuestions: (
      state,
      {
        payload,
      }: PayloadAction<{
        data?: any;
        queryParams?: any;
        isDataLoaded?: boolean;
      }>
    ) => {
      state.flaggedQuestions.data = payload?.data || {};
      state.flaggedQuestions.queryParams = payload?.queryParams || {};
      state.flaggedQuestions.isDataLoaded = true;
    },
    clearFlaggedQuestions: (state) => {
      state.flaggedQuestions = initialState.flaggedQuestions;
    },
    clearDashboardProgress: (state) => {
      state.stats = initialState.stats;
      state.ongoingSessions = initialState.ongoingSessions;
      state.flaggedQuestions = initialState.flaggedQuestions;
    },
    setExamDate: (state, { payload }: PayloadAction<any>) => {
      state.examDate = payload;
    },
  },
});
export const {
  setStats,
  setOngoingSessions,
  setOngoingTests,
  setOngoingExams,
  clearDashboardStats,
  removeOngoingSession,
  setFlaggedQuestions,
  clearFlaggedQuestions,
  clearDashboardProgress,
  setExamDate,
} = dashboardSlice.actions;
export default dashboardSlice.reducer;
