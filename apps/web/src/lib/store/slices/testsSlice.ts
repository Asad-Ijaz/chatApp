import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  tests: {
    data: [],
    questions: [],
    isDataLoaded: false,
    pagination: {},
    queryParams: {},
  },
  singleTest: {
    data: [],
    sessionStatus: "",
    paper: "",
    isDataLoaded: false,
  },
  testResult: {
    data: {},
    isDataLoaded: false,
  },
};

export const testsSlice = createSlice({
  name: "testsSlice",
  initialState,
  reducers: {
    setTests: (
      state,
      {
        payload,
      }: PayloadAction<{
        data?: any[];
        isDataLoaded?: boolean;
        pagination?: any;
        queryParams?: Record<string, any>;
      }>
    ) => {
      console.log(payload, "payload in setTests");
      state.tests.data = payload?.data || [];
      state.tests.queryParams = payload?.queryParams || {};
      state.tests.pagination = payload?.pagination || {};
      state.tests.isDataLoaded = true;
    },
    setSingleTest: (state, { payload }: PayloadAction<any>) => {
      state.singleTest.paper = payload?.paper || "";

      if (Array.isArray(payload?.questions)) {
        state.singleTest.data = payload?.questions;
      } else {
        state.singleTest.data = [];
      }
      state.singleTest.sessionStatus = payload?.sessionStatus || "";
      state.singleTest.isDataLoaded = true;
    },
    addNewTest: (state, { payload }: PayloadAction<any>) => {
      state.tests.data.unshift(payload?.data || {});
      state.tests.questions = payload?.questions || [];
      state.tests.isDataLoaded = true;
    },
    deleteTest: (state, { payload }: PayloadAction<string>) => {
      state.tests.data = state.tests.data?.ongoingTests?.filter(
        (test: any) => test._id !== payload
      );
    },
    updateTest: (state, { payload }: PayloadAction<any>) => {
      const index = state.tests.data.findIndex(
        (test: any) => test._id === payload?._id
      );
      if (index !== -1) {
        state.tests.data[index] = {
          ...state.tests.data[index],
          ...payload,
        };
      }
    },
    setSubmitAnswer: (state, { payload }: PayloadAction<any>) => {
      const questionId = payload?.questionId;
      const isCorrect = payload?.isCorrect;
      const userAnswer = payload?.userAnswer;
      const isFlagged = payload?.isFlagged;
      const sessionCompleted = payload?.sessionCompleted;

      // Update if questionId exists and at least one of: isCorrect, userAnswer, or isFlagged is provided
      if (
        questionId &&
        (isCorrect !== undefined ||
          userAnswer !== undefined ||
          isFlagged !== undefined ||
          sessionCompleted !== undefined)
      ) {
        // Ensure data is an array before calling findIndex
        const dataArray = Array?.isArray(state?.singleTest?.data)
          ? state?.singleTest?.data
          : [];
        const questionIndex = dataArray?.findIndex((item: any) => {
          const itemId =
            item._id || item.id || item.question?._id || item.questionId;
          return itemId && questionId && String(itemId) === String(questionId);
        });

        if (questionIndex !== -1) {
          // Only update fields that are provided in payload
          const updatedItem = { ...dataArray[questionIndex] };

          // Check if we're flagging in this update (setting isFlagged to true)
          const isFlaggingOperation = isFlagged === true;
          // Check if question is currently flagged (before this update)
          const isCurrentlyFlagged = updatedItem.isFlagged === true;

          if (isCorrect !== undefined) {
            updatedItem.isCorrect = isCorrect;
          }

          if (isFlagged !== undefined) {
            updatedItem.isFlagged = isFlagged;
            // Also update questionId.isFlagged if questionId object exists
            if (updatedItem.questionId) {
              updatedItem.questionId = {
                ...updatedItem.questionId,
                isFlagged: isFlagged,
              };
            }
          }

          if (userAnswer !== undefined) {
            // Update userAnswer if we have a valid value (not null)
            // This allows setting userAnswer even when flagging or if question is already flagged
            if (userAnswer !== null) {
              updatedItem.userAnswer = userAnswer;
            }
            // If userAnswer is null, don't update (preserve existing value)
          }

          if (sessionCompleted !== undefined) {
            updatedItem.sessionCompleted = sessionCompleted;
          }
          state.singleTest.data[questionIndex] = updatedItem;
        } else {
          console.warn(
            "Question not found in Redux state for questionId:",
            questionId
          );
        }
      }
    },
    setTestResult: (state, { payload }: PayloadAction<any>) => {
      state.testResult.data = payload?.data;
      state.testResult._id = payload?._id || {};
      state.testResult.isDataLoaded = true;
    },
    clearTests: (state) => initialState,
  },
});

export const {
  addNewTest,
  setTests,
  setSingleTest,
  deleteTest,
  updateTest,
  setSubmitAnswer,
  clearTests,
  setTestResult,
} = testsSlice.actions;
export default testsSlice.reducer;
