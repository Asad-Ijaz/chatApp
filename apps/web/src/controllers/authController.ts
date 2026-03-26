import Cookies from "js-cookie";
import { APP_KEY, COOKIE_SECRET, NETWORK_ERROR } from "../lib/const";
import store from "../lib/store";
import { decryptData, encryptData } from "../lib/utils";
import DefaultController from "./defaultController";
import { setUser } from "../lib/store/slices/authSlice";
import { resetStore } from "../lib/store/actions/resetActions";

class AuthController {
  //session using cookies
  static getSession = () => {
    const session = Cookies.get(APP_KEY || "app_session");
    let decrypted = null;
    if (session) {
      decrypted = decryptData(session, COOKIE_SECRET || "");
    }
    return decrypted;
  };
  static setSession({
    user,
    accessToken,
    isAuthenticated,
  }: {
    user?: any;
    accessToken: any;
    isAuthenticated?: boolean;
  }) {
    console.log(user, accessToken, "set session");
    let persistedData: any = {
      isAuthenticated: isAuthenticated || false,
    };

    if (accessToken) {
      persistedData.accessToken = accessToken;
    }
    if (user) {
      persistedData.user = user;
    }
    const encryptedData = encryptData(persistedData, COOKIE_SECRET || "");
    Cookies.set(APP_KEY || "app_session", encryptedData, {
      expires: 7,
    });
    const session = Cookies.get(APP_KEY || "app_session");
    console.log(session, "@session in set session");

    // Clear sidebar state when user successfully authenticates (login or after verify-otp)
    // This ensures sidebar always starts uncompressed on fresh login
    if (isAuthenticated && typeof window !== "undefined") {
      localStorage.removeItem("sidebar_compress_state");
    }
  }
  static restoreSession() {
    const credentials = AuthController.getSession();
    console.log(credentials, "@credentials in restore session");
    if (credentials) {
      const user = credentials?.user || null;
      user && store.dispatch(setUser(credentials));
    }
  }

  static updateSession({ user, fcmToken }: { user?: any; fcmToken?: any }) {
    let persistedData: any = AuthController.getSession();
    console.log(user, fcmToken, "@update session persisted data");
    if (fcmToken) {
      persistedData.fcmToken = fcmToken;
    }
    if (user) {
      persistedData.user = user;
    }

    const encryptedData = encryptData(persistedData, COOKIE_SECRET || "");
    Cookies.set(APP_KEY || "app_session", encryptedData, {
      expires: 7,
    });
    const jsonString = JSON.stringify(encryptedData);
    const sizeInBytes = new Blob([jsonString]).size;

    console.log(
      persistedData,
      sizeInBytes,
      sizeInBytes / 1024,
      "@session in update"
    );
  }
  static removeSlice() {
    store.dispatch({ type: "auth/logout" });
  }
  static removeSession() {
    Cookies.remove(APP_KEY || "app_session");
    resetStore(store.dispatch);
    // Clear sidebar state from localStorage on logout
    if (typeof window !== "undefined") {
      localStorage.removeItem("sidebar_compress_state");
    }
  }
  static logout() {
    const credentials = AuthController.getSession();
    AuthController.removeSession();
    // resolve(true);
  }
  static socialLogin(data: any) {
    return DefaultController.post(`/api/user/social-login`, data);
  }
  static register(data: any) {
    console.log(data, "data in register");
    return DefaultController.post(`/api/user/register`, data);
  }
  static login(data: any) {
    return DefaultController.post(`/api/user/login`, data);
  }
  static verifyEmailForRegistration(data: any) {
    return DefaultController.post(`/api/user/verifyemail`, data);
  }
  static resendOTP(data: any) {
    return DefaultController.post(`/api/user/resend`, data);
  }
  static resetPassword(data: any) {
    return DefaultController.post(`/api/user/reset-password`, data);
  }
  static forgotPassword(data: any) {
    return DefaultController.post(`/api/user/forget-password`, data);
  }
  static verifyOtpForResetPassword(data: any) {
    return DefaultController.post(`/api/user/verify-otp`, data);
  }
  static syncProfile() {
    return DefaultController.get(`/api/user/sync-profile`);
  }
}

export default AuthController;
