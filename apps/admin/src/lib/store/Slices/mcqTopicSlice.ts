import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  topics: {
    data: [],
    isDataLoaded: false,
    pagination: {},
    queryParams: {},
     
  },
  singleTopic: {
    data: null,
    isDataLoaded: false,
  },
  singleTopicQuestions: {
    data: [],
    pagination: {},
    isDataLoaded: false,
    numberOfQuestions: 0,
  },
};

export const mcqTopicSlice = createSlice({
  name: "mcqTopicSlice",
  initialState,
  reducers: {
    setMcqTopics: (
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
      state.topics.data = payload?.data || [];
      state.topics.queryParams = payload?.queryParams || {};
      state.topics.pagination = payload?.pagination || {};
      state.topics.isDataLoaded = true;
      state.topics.numberOfQuestions = payload?.pagination?.total || 0;
    },
    setSingleTopic: (state, { payload }: PayloadAction<any>) => {
      state.singleTopic.data = payload;
      state.singleTopic.isDataLoaded = true;
    },

    addNewTopic: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload in add new topic");
      state.topics.data.unshift(payload);
    },
    deleteTopic: (state, { payload }: PayloadAction<string>) => {
      state.topics.data = state.topics.data.filter(
        (topic: any) => topic._id !== payload
      );
    },
    updateTopic: (state, { payload }: PayloadAction<any>) => {
      const index = state.topics.data.findIndex(
        (topic: any) => topic._id === payload?._id
      );
      if (index !== -1) {
        state.topics.data[index] = {
          ...state.topics.data[index],
          ...payload,
        };
      }
    },
    updateQuestion: (state, { payload }: PayloadAction<any>) => {
      const index = state.singleTopicQuestions.data.findIndex(
        (question: any) => question?._id === payload?._id
      );
      if (index !== -1) {
        state.singleTopicQuestions.data[index] = {
          ...state.singleTopicQuestions.data[index],
          ...payload,
        };
      }
    },
    setSingleTopicQuestions: (state, { payload }: PayloadAction<any>) => {
      state.singleTopicQuestions.data = payload?.data || [];
      state.singleTopicQuestions.pagination = payload?.pagination || {};
      state.singleTopicQuestions.isDataLoaded = true;
      state.singleTopicQuestions.numberOfQuestions = payload?.pagination?.total || 0;
    },
    setNewQuestion: (state, { payload }: PayloadAction<any>) => {
      state.singleTopicQuestions.data.unshift(payload);
      state.singleTopicQuestions.numberOfQuestions = (state.singleTopicQuestions.numberOfQuestions || 0) + 1;
    },
    deleteQuestionById: (state, { payload }: PayloadAction<string>) => {
      console.log(payload, "payload in delete question by id");
      state.singleTopicQuestions.data = state.singleTopicQuestions.data.filter(
        (question: any) => question?._id !== payload
      );
      state.singleTopicQuestions.numberOfQuestions = (state.singleTopicQuestions.numberOfQuestions || 0) - 1;
    },
    decrementTopicQuestionCount: (  
      state,
      { payload }: PayloadAction<string>
    ) => {
      const topicIndex = state.topics.data.findIndex(
        (topic: any) => topic._id === payload
      );
      if (
        topicIndex !== -1 &&
        state.topics.data[topicIndex].numberOfQuestions > 0
      ) {
        state.topics.data[topicIndex].numberOfQuestions -= 1;
      }
    },
    incrementTopicQuestionCount: (
      state,
      { payload }: PayloadAction<string>
    ) => {
      const topicIndex = state.topics.data.findIndex(
        (topic: any) => topic._id === payload
      );
      if (topicIndex !== -1) {
        state.topics.data[topicIndex].numberOfQuestions =
          (state.topics.data[topicIndex].numberOfQuestions || 0) + 1;
      }
    },
    clearMcqTopics: (state) => {
      // Only clear topics data, preserve singleTopicQuestions and singleTopic
      state.topics = initialState.topics;
    },
    clearMcqQuestionsOfTopic: (state) => {
      state.singleTopicQuestions.data = [];
      state.singleTopicQuestions.pagination = {};
      state.singleTopicQuestions.isDataLoaded = false;
    },
    clearSingleTopic: (state) => {
      state.singleTopic.data = null;
      state.singleTopic.isDataLoaded = false;
    },
  },
});

export const {
  addNewTopic,
  setMcqTopics,
  setSingleTopic,
  setSingleTopicQuestions,
  updateQuestion,
  setNewQuestion,
  deleteQuestionById,
  deleteTopic,
  updateTopic,
  clearMcqTopics,
  clearMcqQuestionsOfTopic,
  clearSingleTopic,
  decrementTopicQuestionCount,
  incrementTopicQuestionCount,
} = mcqTopicSlice.actions;
export default mcqTopicSlice.reducer;
