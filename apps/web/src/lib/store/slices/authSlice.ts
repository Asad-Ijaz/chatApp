import { createSlice } from "@reduxjs/toolkit";

interface Subscription {
  id: string;
  status: string;
  plan?: {
    interval: string;
    interval_count: number;
    amount: number;
    currency: string;
  };
  current_period_end?: number;
  current_period_start?: number;
}

interface UserData {
  fullName?: string;
  name?: string;
  email?: string;
  subscription?: Subscription;
  userSubscription?: boolean;
}

interface AuthState {
  user: {
    user: UserData | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    subscription: Subscription | null;
    userSubscription: boolean;
  };
}

const initialState: AuthState = {
  user: {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    subscription: null,
    userSubscription: false,
  },
};

export const AuthSlice = createSlice({
  name: "AuthSlice",
  initialState,
  reducers: {
    setUser: (state: any, { payload }: { payload: any }) => {
      console.log(payload, "@auth payload");
      state.user = {
        user: payload?.user || state.user?.user || null,
        accessToken: payload?.accessToken || state.user?.accessToken || null,
        isAuthenticated:
          payload?.isAuthenticated !== undefined
            ? payload.isAuthenticated
            : payload?.user
              ? true
              : state.user?.isAuthenticated || false,
        subscription:
          payload?.subscription || state.user?.subscription || null,
        userSubscription:
          payload?.userSubscription !== undefined
            ? payload.userSubscription
            : state.user?.userSubscription || false,
      };
    },

    setSubscription: (state: any, { payload }: { payload: any }) => {
      console.log(payload, "@subscription payload");
      state.user.subscription = payload?.subscription || null;
      state.user.userSubscription = payload?.userSubscription || false;
    },

    userLoggedOut: (state: any) => {
      state.user = {
        user: null,
        accessToken: null,
        isAuthenticated: false,
        subscription: null,
        userSubscription: false,
      };
    },
  },
});

export const { setUser, setSubscription, userLoggedOut } = AuthSlice.actions;
export default AuthSlice.reducer;
