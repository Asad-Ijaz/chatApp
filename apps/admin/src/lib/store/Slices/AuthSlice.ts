import { createSlice } from "@reduxjs/toolkit";

interface AuthState {
  user: {};
}

const initialState: any = {
  user: { user: null, accessToken: null, isAuthenticated: false },
};

export const AuthSlice = createSlice({
  name: "AuthSlice",
  initialState,
  reducers: {
    setUser: (state: any, { payload }: { payload: any }) => {
      console.log(payload, "@auth payload");
      state.user = {
        user: payload?.user,
        accessToken: payload?.accessToken,
        isAuthenticated: true,
      };
    },

    userLoggedOut: (state: any) => {
      state.user = {
        user: null,
        accessToken: null,
        isAuthenticated: false,
      };
    },
  },
});

export const { setUser, userLoggedOut } = AuthSlice.actions;
export default AuthSlice.reducer;
