"use client";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { CALLBACK_STATUS } from "../utils/const";
import AuthController from "../controllers/authController";
import { setUser } from "../store/Slices/AuthSlice";

export const useAuth = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.Auth.user);
  const session = AuthController.getSession();

  useEffect(() => {
    if (!user?.isAuthenticated && session?.isAuthenticated) {
      dispatch(
        setUser({
          user: session.user,
          accessToken: session.accessToken,
        })
      );
    }
  }, [user?.isAuthenticated, session?.isAuthenticated, dispatch]);

  const handleLogin = useCallback(
    async (
      payload = { email: "", password: "" },
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const resData: any = await AuthController?.login(payload);
 console.log(resData, "resData in login");
        if (!resData) {
          throw new Error("No data received from login API");
        }

        const accessToken = resData?.data?.token || null;

        const persistedData = {
          user: {
            id: resData?.data?.data?.id || null,
            name: resData?.data?.data?.name || null,
            email: resData?.data?.data?.email || null,
          },
          accessToken: accessToken,
        };
        const userData: any = {
          id: resData?.data?.data?.id || null,
          name: resData?.data?.data?.name || null,
          email: resData?.data?.data?.email || null,
          
        };

        AuthController.setSession({ user: userData, accessToken });
        dispatch(setUser(persistedData));

        callback && callback(CALLBACK_STATUS.SUCCESS, resData);
      } catch (error: any) {
        console.error("Login error:", error);
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Login failed");
        callback && callback(CALLBACK_STATUS.ERROR, errorMessage);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );

  const handleLogout = useCallback(
    async (callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const res = await AuthController.logout();
        callback && callback(CALLBACK_STATUS.SUCCESS, res);
      } catch (error) {
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    []
  );
 
  return {
    handleLogin,
    handleLogout,
    session: session || null, // from local storage
    user: user?.user || session?.user || null, // from redux or fallback to session
  };
};
