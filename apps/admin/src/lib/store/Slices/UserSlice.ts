import { createSlice } from "@reduxjs/toolkit";
import { userLoggedOut } from "./AuthSlice";

const initialState = {
  users: { users: [], totalPages: 0, queryParams: null },
  metrics: {},
  singleUser: {},
  examDate: null,
};

export const userSlice = createSlice({
  name: "userSlice",
  initialState,
  reducers: {
    setUsers: (state, { payload }) => {
      state.users = payload;
    },
    setSingleUser: (state, { payload }) => {
      state.singleUser = payload;
    },
    setMetrics: (state, { payload }) => {
      state.metrics = payload;
    },
     
    deleteUser: (state, { payload }) => {
      console.log(payload, "delete payload");
      state.users.users = state.users.users.filter(
        (user: any) => user._id !== payload._id,
      );
    },
    updateUser: (state: any, { payload }) => {
      const index = state.patients.patients.findIndex(
        (patient: any) => patient._id === payload?._id,
      );
      if (index !== -1) {
        state.patients.patients[index] = {
          ...state.patients.patients[index],
          ...payload,
        };
      }
    },
 setExamDate: (state, { payload }) => {
      state.examDate = payload;
    },
    clearMetrics: (state: any) => {
      state.metrics = initialState.metrics;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userLoggedOut, () => initialState);
  },
});

export const {
  setUsers,
  deleteUser,
  setMetrics,
  setSingleUser,
  updateUser,
  setExamDate,
  clearMetrics,
} = userSlice.actions;
export default userSlice.reducer;
