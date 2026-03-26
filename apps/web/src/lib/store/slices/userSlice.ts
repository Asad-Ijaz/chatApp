import { createSlice } from "@reduxjs/toolkit";
// import authSlice from "./authSlice";

const initialState = {
  users: { users: [], totalPages: 0, queryParams: null },
};

export const userSlice = createSlice({
  name: "userSlice",
  initialState,
  reducers: {
    setUsers: (state, { payload }) => {
      state.users = payload;
    },
  },
});

export const { setUsers } = userSlice.actions;
export default userSlice.reducer;
