import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  tumours: {
    data: [],
    isDataLoaded: false,
    queryParams: {},
    pagination: {},
  },
  tumourPracticeSession: {
    data: [],
    isDataLoaded: false,
    currentPage: 0,
    sessionId: null,
    microReport: {
      correctAnswers: 0,
      incorrectAnswers: 0,
      flagged: 0,
    },
  },
};

export const tumoursSlice = createSlice({
  name: "tumoursSlice",
  initialState,
  reducers: {
    setTumours: (
      state,
      {
        payload,
      }: PayloadAction<{
        data?: any;
        isDataLoaded?: boolean;
        queryParams?: any;
        pagination?: any;
      }>
    ) => {
      console.log(payload, "payload");
      state.tumours.data = payload || [];
      state.tumours.isDataLoaded = true;
      state.tumours.pagination = payload?.pagination || {};
      state.tumours.queryParams = payload?.queryParams || {};
    },
    setTumourPracticeSession: (state, { payload }: PayloadAction<any>) => {
      // If payload contains userQuestions array, replace all data with it
      if (payload?.userQuestions && Array.isArray(payload.userQuestions)) {
        state.tumourPracticeSession.data = payload.userQuestions.map((item: any) => {
          // Structure each question item to match expected format
          const questionId = item?.questionId?._id || item?.questionId?.id;
          return {
            _id: item._id || questionId,
            question: item.questionId, // Extract questionId object as question
            isCorrect: item.isCorrect,
            userAnswer: item.userAnswer,
            isFlagged: item.isFlagged,
            isAttempted: item.isAttempted,
          };
        });
      } else if (payload?.data) {
        // Legacy support: single question addition
          state.tumourPracticeSession.data = [...state.tumourPracticeSession.data, payload?.data];
      }
      state.tumourPracticeSession.isDataLoaded = true;
      state.tumourPracticeSession.currentPage = payload?.currentPage || 0;
      if (payload?.sessionId) {
        state.tumourPracticeSession.sessionId = payload.sessionId;
      }
      if (payload?.microReport) {
        state.tumourPracticeSession.microReport = {
          correctAnswers: payload.microReport.correctAnswers || 0,
          incorrectAnswers: payload.microReport.incorrectAnswers || 0,
          flagged: payload.microReport.flagged || 0,
        };
      }
    },
    setMicroReport: (state, { payload }: PayloadAction<any>) => {
      if (payload) {
        state.tumourPracticeSession.microReport = {
          correctAnswers: payload.correctAnswers || 0,
          incorrectAnswers: payload.incorrectAnswers || 0,
          flagged: payload.flagged || 0,
        };
      }
    },
    setUserQuestionsFromResponse: (state, { payload }: PayloadAction<any>) => {
      // Update userQuestions array from submit response
      if (payload?.userQuestions && Array.isArray(payload.userQuestions)) {
        state.tumourPracticeSession.data = payload.userQuestions.map((item: any) => {
          // Structure each question item to match expected format
          const questionId = item?.questionId?._id || item?.questionId?.id;
          return {
            _id: item._id || questionId,
            question: item.questionId, // Extract questionId object as question
            isCorrect: item.isCorrect,
            userAnswer: item.userAnswer,
            isFlagged: item.isFlagged,
            isAttempted: item.isAttempted,
          };
        });
      }
    },
    setSubmitAnswer: (state, { payload }: PayloadAction<any>) => {
      const questionId = payload?.questionId;
      const isCorrect = payload?.isCorrect;
      const userAnswer = payload?.userAnswer;
      const isFlagged = payload?.isFlagged;

      // Update if questionId exists and at least one of: isCorrect, userAnswer, or isFlagged is provided
      if (
        questionId &&
        (isCorrect !== undefined ||
          userAnswer !== undefined ||
          isFlagged !== undefined)
      ) {
        const questionIndex = state.tumourPracticeSession.data.findIndex((item: any) => {
          const itemId =
            item._id || item.id || item.question?._id || item.questionId;
          return itemId && questionId && String(itemId) === String(questionId);
        });

        if (questionIndex !== -1) {
          // Only update fields that are provided in payload
          const updatedItem = { ...state.tumourPracticeSession.data[questionIndex] };
          if (isCorrect !== undefined) {
            updatedItem.isCorrect = isCorrect;
          }
          // Flag and answer are independent - both can coexist
          if (isFlagged !== undefined) {
            updatedItem.isFlagged = isFlagged;
            // Also update question.isFlagged if question object exists
            if (updatedItem.question) {
              updatedItem.question = {
                ...updatedItem.question,
                isFlagged: isFlagged,
              };
            }
          }
          if (userAnswer !== undefined) {
            updatedItem.userAnswer = userAnswer;
          }
          state.tumourPracticeSession.data[questionIndex] = updatedItem;
        } else {
          console.warn(
            "Question not found in Redux state for questionId:",
            questionId
          );
        }
      }
    },
    removeLastTumour: (state) => {
      if (state.tumourPracticeSession.data.length > 0) {
        state.tumourPracticeSession.data = state.tumourPracticeSession.data.slice(0, -1);
      }
    },
    clearTumours: (state) => {
      state.tumours = initialState.tumours;
    },
    clearTumourPracticeSession: (state) => {
      state.tumourPracticeSession = initialState.tumourPracticeSession;
    },
  },
});
export const {
  setTumours,
  clearTumours,
  setTumourPracticeSession,
  setSubmitAnswer,
  removeLastTumour,
  clearTumourPracticeSession,
  setMicroReport,
  setUserQuestionsFromResponse,
} = tumoursSlice.actions;
export default tumoursSlice.reducer;
