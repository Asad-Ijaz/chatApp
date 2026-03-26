import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  exams: {
    data: [],
    questions: [],
    isDataLoaded: false,
    pagination: {},
    queryParams: {},
  },
  singleExam: {
    data: [],
    timeInfo: {},
    paper: "",
    isDataLoaded: false,
  },
  examResult: {
    data: {},
    isDataLoaded: false,
  },
};

export const examsSlice = createSlice({
  name: "examsSlice",
  initialState,
  reducers: {
    setExams: (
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
      state.exams.data = payload?.data || [];
      state.exams.queryParams = payload?.queryParams || {};
      state.exams.pagination = payload?.pagination || {};
      state.exams.isDataLoaded = true;
    },
    setSingleExam: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload in setSingleExam");
      // Handle both cases: payload is array or payload has questions property
      state.singleExam.paper = payload?.paper || "";
      if (Array.isArray(payload?.questions)) {
        state.singleExam.data = payload?.questions || [];
      } else {
        state.singleExam.data = [];
      }
      console.log(state.singleExam.data, "state.singleExam.data");
      state.singleExam.timeInfo = payload?.timeInfo || {};
      state.singleExam.isDataLoaded = true;
    },
    addNewExam: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload in add new exam");
      state.exams.data.unshift(payload?.data || {});
      state.exams.questions = payload?.questions || [];
      state.exams.isDataLoaded = true;
    },
    deleteExam: (state, { payload }: PayloadAction<string>) => {
      state.exams.data = state.exams.data.filter(
        (exam: any) => exam._id !== payload
      );
    },
    updateExam: (state, { payload }: PayloadAction<any>) => {
      const index = state.exams.data.findIndex(
        (exam: any) => exam._id === payload?._id
      );
      if (index !== -1) {
        state.exams.data[index] = {
          ...state.exams.data[index],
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
        const dataArray = Array?.isArray(state?.singleExam?.data)
          ? state?.singleExam?.data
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
          state.singleExam.data[questionIndex] = updatedItem;
        } else {
          console.warn(
            "Question not found in Redux state for questionId:",
            questionId
          );
        }
      }
    },
    // setSubmitAnswer: (state, { payload }: PayloadAction<any>) => {
    //   const questionId = payload?.questionId;
    //   const isCorrect = payload?.isCorrect;
    //   const userAnswer = payload?.userAnswer;
    //   const isFlagged = payload?.isFlagged;
    //   const sessionCompleted = payload?.sessionCompleted;

    //   // Update if questionId exists and at least one of: isCorrect, userAnswer, or isFlagged is provided
    //   if (
    //     questionId &&
    //     (isCorrect !== undefined ||
    //       userAnswer !== undefined ||
    //       isFlagged !== undefined ||
    //       sessionCompleted !== undefined)
    //   ) {
    //     // Ensure data is an array before calling findIndex
    //     const dataArray = Array?.isArray(state?.singleExam?.data)
    //       ? state?.singleExam?.data
    //       : [];
    //     const questionIndex = dataArray?.findIndex((item: any) => {
    //       const itemId =
    //         item._id || item.id || item.question?._id || item.questionId;
    //       return itemId && questionId && String(itemId) === String(questionId);
    //     });

    //     if (questionIndex !== -1) {
    //       // Only update fields that are provided in payload
    //       const updatedItem = { ...dataArray[questionIndex] };
    //       if (isCorrect !== undefined) {
    //         updatedItem.isCorrect = isCorrect;
    //       }
    //       if (isFlagged !== undefined) {
    //         updatedItem.isFlagged = isFlagged;
    //         // When question is flagged, clear userAnswer and isCorrect (so it doesn't count as wrong)
    //         if (isFlagged === true) {
    //           updatedItem.userAnswer = null;
    //           updatedItem.isCorrect = undefined;
    //         }
    //       }
    //       if (userAnswer !== undefined) {
    //         // Only update userAnswer if question is not flagged
    //         if (!updatedItem.isFlagged) {
    //           updatedItem.userAnswer = userAnswer;
    //         }
    //       }
    //       if (sessionCompleted !== undefined) {
    //         updatedItem.sessionCompleted = sessionCompleted;
    //       }
    //       state.singleExam.data[questionIndex] = updatedItem;
    //     } else {
    //       console.warn(
    //         "Question not found in Redux state for questionId:",
    //         questionId
    //       );
    //     }
    //   }
    // },
    setExamResult: (state, { payload }: PayloadAction<any>) => {
      state.examResult.data = payload?.data;
      state.examResult._id = payload?._id || {};
      state.examResult.isDataLoaded = true;
    },
    clearExams: (state) => initialState,
  },
});

export const {
  addNewExam,
  setExams,
  setSingleExam,
  deleteExam,
  updateExam,
  setSubmitAnswer,
  clearExams,
  setExamResult,
} = examsSlice.actions;
export default examsSlice.reducer;
