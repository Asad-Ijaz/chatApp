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
};

export const topicSlice = createSlice({
  name: "topicSlice",
  initialState,
  reducers: {
    setTopics: (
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
    clearTopics: (state) => initialState,
  },
});

export const {
  addNewTopic,
  setTopics,
  setSingleTopic,
  deleteTopic,
  updateTopic,
  clearTopics,
} = topicSlice.actions;
export default topicSlice.reducer;
