import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  folders: {
    data: [],
    isDataLoaded: false,
    queryParams: {},
    pagination: {},
  },
  singleFlashcard: {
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

export const flashcardsSlice = createSlice({
  name: "flashcardsSlice",
  initialState,
  reducers: {
    setFolders: (state, { payload }: PayloadAction<any>) => {
      state.folders.data = payload?.data || [];
      state.folders.queryParams = payload?.queryParams || {};
      state.folders.pagination = payload?.pagination || {};
      state.folders.isDataLoaded = true;
    },
    clearFolders: (state) => {
      state.folders = initialState.folders;
    },
    setSingleFlashcard: (state, { payload }: PayloadAction<any>) => {
      // If payload contains userQuestions array, replace all data with it
      if (payload?.userQuestions && Array.isArray(payload.userQuestions)) {
        state.singleFlashcard.data = payload.userQuestions.map((item: any) => {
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
        state.singleFlashcard.data = [
          ...state.singleFlashcard.data,
          payload?.data,
        ];
      }
      state.singleFlashcard.isDataLoaded = true;
      state.singleFlashcard.currentPage = payload?.currentPage || 0;
      if (payload?.sessionId) {
        state.singleFlashcard.sessionId = payload.sessionId;
      }
      if (payload?.microReport) {
        state.singleFlashcard.microReport = {
          correctAnswers: payload.microReport.correctAnswers || 0,
          incorrectAnswers: payload.microReport.incorrectAnswers || 0,
          flagged: payload.microReport.flagged || 0,
        };
      }
    },
    setMicroReport: (state, { payload }: PayloadAction<any>) => {
      if (payload) {
        state.singleFlashcard.microReport = {
          correctAnswers: payload.correctAnswers || 0,
          incorrectAnswers: payload.incorrectAnswers || 0,
          flagged: payload.flagged || 0,
        };
      }
    },
    setUserQuestionsFromResponse: (state, { payload }: PayloadAction<any>) => {
      // Update userQuestions array from submit response
      if (payload?.userQuestions && Array.isArray(payload.userQuestions)) {
        state.singleFlashcard.data = payload.userQuestions.map((item: any) => {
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
    setSubmitAnswerFlashcard: (state, { payload }: PayloadAction<any>) => {
      const questionId = payload?.questionId;
      const isCorrect = payload?.isCorrect;
      const userAnswer = payload?.userAnswer;
      const isFlagged = payload?.isFlagged;
      const isAttempted = payload?.isAttempted;

      // Update if questionId exists and at least one of: isCorrect, userAnswer, isFlagged, or isAttempted is provided
      if (
        questionId &&
        (isCorrect !== undefined ||
          userAnswer !== undefined ||
          isFlagged !== undefined ||
          isAttempted !== undefined)
      ) {
        const questionIndex = state.singleFlashcard.data.findIndex(
          (item: any) => {
            const itemId =
              item._id || item.id || item.question?._id || item.questionId;
            return (
              itemId && questionId && String(itemId) === String(questionId)
            );
          }
        );

        if (questionIndex !== -1) {
          // Only update fields that are provided in payload
          const updatedItem = { ...state.singleFlashcard.data[questionIndex] };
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
          if (isAttempted !== undefined) {
            updatedItem.isAttempted = isAttempted;
          }
          state.singleFlashcard.data[questionIndex] = updatedItem;
        } else {
          console.warn(
            "Question not found in Redux state for questionId:",
            questionId
          );
        }
      }
    },
    removeLastFlashcard: (state) => {
      if (state.singleFlashcard.data.length > 0) {
        state.singleFlashcard.data = state.singleFlashcard.data.slice(0, -1);
      }
    },
    clearSingleFlashcard: (state) => {
      state.singleFlashcard = initialState.singleFlashcard;
    },
  },
});
export const {
  setFolders,
  clearFolders,
  setSingleFlashcard,
  setSubmitAnswerFlashcard,
  removeLastFlashcard,
  clearSingleFlashcard,
  setMicroReport,
  setUserQuestionsFromResponse,
} = flashcardsSlice.actions;
export default flashcardsSlice.reducer;
