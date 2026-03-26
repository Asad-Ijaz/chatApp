import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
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
  folders: {
    data: [],
    isDataLoaded: false,
    pagination: {},
    queryParams: {},
  },
};

export const topicSlice = createSlice({
  name: "topicSlice",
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
    setSingleTopic: (state, { payload }: PayloadAction<any>) => {
      state.singleTopic.data = payload;
      state.singleTopic.isDataLoaded = true;
    },

    addNewFolder: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload in add new folder");
      state.folders.data.unshift(payload);
    },
    deleteFolder: (state, { payload }: PayloadAction<string>) => {
      // Delete folder from folders array
      if (Array.isArray(state.folders.data)) {
        state.folders.data = state.folders.data.filter(
          (folder: any) => folder._id !== payload && folder.id !== payload
        );
      }
    },
    addNewTopic: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload in add new topic");
      // Add topic to the appropriate folder's topics array
      // Check for folderId or folder in payload (API might return either)
      const folderId =
        payload?.folderId ||
        payload?.folder?._id ||
        payload?.folder?.id ||
        payload?.folder;

      if (Array.isArray(state.folders.data) && folderId) {
        const folderIndex = state.folders.data.findIndex(
          (folder: any) => folder._id === folderId || folder.id === folderId
        );
        if (folderIndex !== -1) {
          if (!Array.isArray(state.folders.data[folderIndex].topics)) {
            state.folders.data[folderIndex].topics = [];
          }
          state.folders.data[folderIndex].topics.unshift(payload);
          // Update totalTopics count
          state.folders.data[folderIndex].totalTopics =
            (state.folders.data[folderIndex].totalTopics || 0) + 1;
        }
      }
    },
    deleteTopic: (state, { payload }: PayloadAction<string>) => {
      // Delete topic from all folders
      if (Array.isArray(state.folders.data)) {
        state.folders.data.forEach((folder: any) => {
          if (Array.isArray(folder.topics)) {
            const topicExists = folder.topics.some(
              (topic: any) => topic._id === payload || topic.id === payload
            );
            folder.topics = folder.topics.filter(
              (topic: any) => topic._id !== payload && topic.id !== payload
            );
            // Decrement totalTopics if topic was found and removed
            if (topicExists && folder.totalTopics > 0) {
              folder.totalTopics = (folder.totalTopics || 0) - 1;
            }
          }
        });
      }
    },
    updateTopic: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, state.folders.data, "payload in update topic");

      const topicId = payload?._id || payload?.id;

      if (!topicId) {
        console.warn("updateTopic: No topic ID found in payload", payload);
        return;
      }

      // Update topic in folders - only update in the folder where the topic actually belongs
      // Use folderId from payload if available, otherwise find the first folder containing the topic
      if (Array.isArray(state.folders.data)) {
        const folderId =
          payload?.folderId || payload?.folder?._id || payload?.folder?.id;

        if (folderId) {
          // If folderId is provided, only update in that specific folder
          const folderIndex = state.folders.data.findIndex(
            (folder: any) => folder._id === folderId || folder.id === folderId
          );
          if (
            folderIndex !== -1 &&
            Array.isArray(state.folders.data[folderIndex].topics)
          ) {
            const topicIndex = state.folders.data[folderIndex].topics.findIndex(
              (topic: any) =>
                topic._id === topicId ||
                topic.id === topicId ||
                topic._id === payload?._id ||
                topic.id === payload?.id
            );
            if (topicIndex !== -1) {
              state.folders.data[folderIndex].topics[topicIndex] = {
                ...state.folders.data[folderIndex].topics[topicIndex],
                ...payload,
              };
            }
          }
        } else {
          // If no folderId, find the first folder containing the topic and update only there
          for (const folder of state.folders.data) {
            if (Array.isArray(folder.topics)) {
              const topicIndex = folder.topics.findIndex(
                (topic: any) =>
                  topic._id === topicId ||
                  topic.id === topicId ||
                  topic._id === payload?._id ||
                  topic.id === payload?.id
              );
              if (topicIndex !== -1) {
                folder.topics[topicIndex] = {
                  ...folder.topics[topicIndex],
                  ...payload,
                };
                // Stop after first match - topic should only belong to one folder
                break;
              }
            }
          }
        }
      }

      // Update singleTopic if it matches
      if (
        state.singleTopic.data?._id === topicId ||
        state.singleTopic.data?.id === topicId
      ) {
        state.singleTopic.data = {
          ...state.singleTopic.data,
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
      state.singleTopicQuestions.numberOfQuestions =
        payload?.pagination?.total || 0;
    },
    setNewQuestion: (state, { payload }: PayloadAction<any>) => {
      state.singleTopicQuestions.data.unshift(payload);
      state.singleTopicQuestions.numberOfQuestions =
        (state.singleTopicQuestions.numberOfQuestions || 0) + 1;
    },
    deleteQuestionById: (state, { payload }: PayloadAction<string>) => {
      console.log(payload, "payload in delete question by id");
      state.singleTopicQuestions.data = state.singleTopicQuestions.data.filter(
        (question: any) => question?._id !== payload
      );
      state.singleTopicQuestions.numberOfQuestions =
        (state.singleTopicQuestions.numberOfQuestions || 0) - 1;
    },
    decrementTopicQuestionCount: (
      state,
      { payload }: PayloadAction<string>
    ) => {
      // Decrement question count in folders
      if (Array.isArray(state.folders.data)) {
        state.folders.data.forEach((folder: any) => {
          if (Array.isArray(folder.topics)) {
            const topicIndex = folder.topics.findIndex(
              (topic: any) => topic._id === payload || topic.id === payload
            );
            if (
              topicIndex !== -1 &&
              folder.topics[topicIndex].numberOfQuestions > 0
            ) {
              folder.topics[topicIndex].numberOfQuestions -= 1;
            }
          }
        });
      }
    },
    incrementTopicQuestionCount: (
      state,
      { payload }: PayloadAction<string>
    ) => {
      // Increment question count in folders
      if (Array.isArray(state.folders.data)) {
        state.folders.data.forEach((folder: any) => {
          if (Array.isArray(folder.topics)) {
            const topicIndex = folder.topics.findIndex(
              (topic: any) => topic._id === payload || topic.id === payload
            );
            if (topicIndex !== -1) {
              folder.topics[topicIndex].numberOfQuestions =
                (folder.topics[topicIndex].numberOfQuestions || 0) + 1;
            }
          }
        });
      }
    },
    clearSingleTopicQuestions: (state) => {
      state.singleTopicQuestions = initialState.singleTopicQuestions;
    },
  },
});

export const {
  addNewFolder,
  deleteFolder,
  addNewTopic,
  setSingleTopic,
  setSingleTopicQuestions,
  updateQuestion,
  setNewQuestion,
  deleteQuestionById,
  deleteTopic,
  updateTopic,
  clearSingleTopicQuestions,
  decrementTopicQuestionCount,
  incrementTopicQuestionCount,
  setFolders,
  clearFolders,
} = topicSlice.actions;
export default topicSlice.reducer;
