"use client";
import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CALLBACK_STATUS } from "../const";
import AuthController from "../../controllers/authController";
import { setUser, setSubscription } from "../store/slices/authSlice";

export const useAuth = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.Auth.user);
  const session = AuthController.getSession();

  const handleRegister = useCallback(
    async (payload: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, 2);

        const resData: any = await AuthController.register(payload);
        const accessToken = resData?.data?.verificationToken;

        // Store accessToken ONLY in Redux (not in session cookie yet)
        // This token will be used for verify-otp API call
        dispatch(
          setUser({
            accessToken,
            isAuthenticated: false,
          })
        );

        // Store only email and isAuthenticated: false in session cookie (no accessToken)
        // accessToken will be stored in session cookie only after verify-otp
        AuthController.setSession({
          accessToken: accessToken,
          isAuthenticated: false,
        });

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error: any) {
        console.error("Register error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  const handleVerifyUserRegistration = useCallback(
    async (payload: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, 2);

        const resData: any =
          await AuthController.verifyEmailForRegistration(payload);
        const accessToken =
          resData?.data?.accessToken || resData?.data?.verificationToken;

        AuthController.setSession({
          user: null,
          accessToken,
          isAuthenticated: false,
        });
        dispatch(setUser({ user: null, accessToken, isAuthenticated: false }));

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error) {
        console.error("Verify OTP error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  const handleVerifyOtpForResetPassword = useCallback(
    async (payload: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, 2);

        const resData: any =
          await AuthController.verifyOtpForResetPassword(payload);
        const accessToken =
          resData?.data?.accessToken || resData?.data?.verificationToken;
        console.log(resData, "resData in verify OTP for reset password");
        AuthController.setSession({
          user: null,
          accessToken,
          isAuthenticated: false,
        });
        dispatch(setUser({ user: null, accessToken, isAuthenticated: false }));

        callback &&
          callback(CALLBACK_STATUS.SUCCESS, {
            message: resData?.message,
            route: "reset-password",
            isResetPassword: true,
          });
      } catch (error) {
        console.error("Verify OTP error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  const handleResendOTP = useCallback(
    async (payload: any, callback: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, 2);

        const resData: any = await AuthController.resendOTP(payload);
        const accessToken =
          resData?.data?.accessToken || resData?.data?.verificationToken;
        console.log(resData, "resData in resend OTP");
        const userData = {
          name: resData?.data?.name || null,
          email: resData?.data?.email || null,
        };
        AuthController.setSession({
          user: null,
          accessToken,
          isAuthenticated: false,
        });
        dispatch(setUser({ user: null, accessToken, isAuthenticated: false }));

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error) {
        console.error("Verify OTP error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  const handleLogin = useCallback(
    async (
      payload = { email: "", password: "" },
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const resData: any = await AuthController?.login(payload);
        // console.log(resData, "resData in login");
        if (!resData) {
          throw new Error("No data received from login API");
        }

        const accessToken = resData?.data?.accessToken || null;

        const persistedData = {
          user: {
            name: resData?.data?.name || null,
            email: resData?.data?.email || null,
            institution: resData?.data?.institution || null,
          },
          accessToken: accessToken,
          isAuthenticated: true,
        };
        const userData: any = {
          name: resData?.data?.name || null,
          email: resData?.data?.email || null,
          institution: resData?.data?.institution || null,
        };

        AuthController.setSession({
          user: userData,
          accessToken,
          isAuthenticated: true,
        });
        dispatch(setUser(persistedData));

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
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
  const handleForgotPassword = useCallback(
    async (
      payload = { email: "" },
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const resData: any = await AuthController?.forgotPassword(payload);
        // console.log(resData, "resData in login");
        if (!resData) {
          throw new Error("No data received from reset password API");
        }
        console.log(resData, "resData in forgot password");
        const accessToken = resData?.data?.accessToken || null;

        AuthController.setSession({
          user: null,
          accessToken,
          isAuthenticated: false,
        });
        dispatch(setUser({ user: null, accessToken, isAuthenticated: false }));

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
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
  const handleResetPassword = useCallback(
    async (
      payload = { newPassword: "" },
      callback: (status: string, data?: any) => void
    ) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);
        const resData: any = await AuthController?.resetPassword(payload);
        // console.log(resData, "resData in login");
        if (!resData) {
          throw new Error("No data received from reset password API");
        }
        console.log(resData, "resData in reset password");

        callback && callback(CALLBACK_STATUS.SUCCESS, resData?.message);
      } catch (error: any) {
        console.error("reset password error:", error);
        const errorMessage =
          error?.message ||
          (typeof error === "string" ? error : "Reset password failed");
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

  const handleSyncProfile = useCallback(
    async (callback?: (status: string, data?: any) => void) => {
      try {
        callback && callback(CALLBACK_STATUS.LOADING, true);

        const resData: any = await AuthController.syncProfile();

        if (!resData?.data) {
          throw new Error("No profile data received");
        }
        console.log(resData, "resData in sync profile");

        // Extract user data
        const userData = {
          name: resData?.data?.fullName || resData?.data?.name || null,
          fullName: resData?.data?.fullName || null,
          email: resData?.data?.email || null,
          flashcardFlaggedQuestions:
            resData?.data?.flashcardFlaggedQuestions || [],
        };

        // Extract subscription data
        const subscription = resData?.data?.subscription || null;
        const userSubscription = resData?.data?.userSubscription || false;

        console.log("Subscription data:", { subscription, userSubscription });

        // Update session with latest profile data (including subscription)
        AuthController.updateSession({
          user: {
            ...userData,
            subscription,
            userSubscription,
          },
        });

        // Update Redux state with latest profile and subscription data
        dispatch(
          setUser({
            user: userData,
            isAuthenticated: true,
            subscription,
            userSubscription,
            flashcardFlaggedQuestions:
              resData?.data?.flashcardFlaggedQuestions || [],
          })
        );

        const profileData = {
          ...userData,
          subscription,
          userSubscription,
          flashcardFlaggedQuestions:
            resData?.data?.flashcardFlaggedQuestions || [],
        };

        callback && callback(CALLBACK_STATUS.SUCCESS, profileData);
        return profileData;
      } catch (error: any) {
        console.error("Sync profile error:", error);
        callback && callback(CALLBACK_STATUS.ERROR, error);
        return null;
      } finally {
        callback && callback(CALLBACK_STATUS.LOADING, false);
      }
    },
    [dispatch]
  );
  console.log(user, "user in auth hook");
  // Get flashcardFlaggedQuestions from session (where syncProfile stores it) or from Redux user
  const flashcardFlaggedQuestions =
    session?.user?.flashcardFlaggedQuestions ||
    user?.user?.flashcardFlaggedQuestions ||
    user?.flashcardFlaggedQuestions ||
    [];

  return {
    handleLogin,
    handleLogout,
    handleRegister,
    handleVerifyUserRegistration,
    handleResendOTP,
    handleForgotPassword,
    handleResetPassword,
    handleVerifyOtpForResetPassword,
    handleSyncProfile,
    session: session || null, // from local storage
    user: user?.user || null, // from redux
    isAuthenticated: user?.isAuthenticated || false,
    flashcardFlaggedQuestions,
  };
};
