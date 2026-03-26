import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  questions: {
    data: [],
    isDataLoaded: false,
    pagination: {},
    queryParams: {},
  },
  singleQuestion: {
    data: null,
    isDataLoaded: false,
  },
};

export const questionSlice = createSlice({
  name: "questionSlice",
  initialState,
  reducers: {
    setQuestions: (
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
      state.questions.data = payload?.data || [];
      state.questions.queryParams = payload?.queryParams || {};
      state.questions.pagination = payload?.pagination || {};
      state.questions.isDataLoaded = true;
    },
    setSingleQuestion: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload");
      state.singleQuestion.data = payload;
      state.singleQuestion.isDataLoaded = true;
    },
    addNewQuestion: (state, { payload }: PayloadAction<any>) => {
      state.questions.data.unshift(payload);
    },
    deleteQuestion: (state, { payload }: PayloadAction<string>) => {
      state.questions.data = state.questions.data.filter(
        (question: any) => question._id !== payload
      );
    },
    updateQuestion: (state, { payload }: PayloadAction<any>) => {
      console.log(payload,state.questions.data, "payloadisisisis");
      const index = state.questions.data.findIndex(
        (question: any) => question._id === payload?._id
      );
      if (index !== -1) {
        state.questions.data[index] = {
          ...state.questions.data[index],
          ...payload,
        };
      }
    },
    clearQuestions: (state) => initialState,
  },
});

export const {
  addNewQuestion,
  setQuestions,
  setSingleQuestion,
  deleteQuestion,
  updateQuestion,
  clearQuestions,
} = questionSlice.actions;
export default questionSlice.reducer;
