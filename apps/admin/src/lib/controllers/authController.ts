import Cookies from "js-cookie";
import { apiClient } from "../config/api.confi";
import { APP_KEY, COOKIE_SECRET } from "../utils/const";
import store from "../store";
import { setUser, userLoggedOut } from "../store/Slices/AuthSlice";
import { clearFolders } from "../store/Slices/topicSlice";
import { clearQuestions } from "../store/Slices/questionSlice";
import { decryptData, encryptData } from "../utils/utils";
import DefaultController from "./defatultController";
import { clearMetrics } from "../store/Slices/UserSlice";

class AuthController {
  static saveFcmToken(token: any) {
    apiClient({
      url: "/api/company/notification/add-fcm-token",
      method: "POST",
      data: { token },
    })
      .then((res: any) => {
        if (res?.data?.success) {
          console.log(res?.data?.data, "@saveFcmToken res");
          this.updateSession({ fcmToken: token });
        }
      })
      .catch((err) => {
        console.log("@save token err...", err?.response?.data);
      });
  }

  //session using cookies
  static getSession = () => {
    const session = Cookies.get(APP_KEY || "app_session");
    let decrypted = null;
    if (session) {
      decrypted = decryptData(session, COOKIE_SECRET || "");
    }
    return decrypted;
  };
  static setSession({ user, accessToken }: { user: any; accessToken: any }) {
    console.log(user, accessToken, "set session");
    let persistedData: any = {
      isAuthenticated: true,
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

    // Clear sidebar state when user successfully authenticates (login)
    // This ensures sidebar always starts uncompressed on fresh login
    if (typeof window !== "undefined") {
      localStorage.removeItem("sidebar_compress_state");
    }
  }
  static restoreSession() {
    const credentials = AuthController.getSession();
    if (credentials) {
      const user = credentials?.user || null;
      const workspace = credentials?.workspace || null;
      user && store.dispatch(setUser(user));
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
    // Reset all slices to initial state
    store.dispatch(userLoggedOut()); // This also resets UserSlice via extraReducers
    store.dispatch(clearFolders());
    store.dispatch(clearQuestions());
    store.dispatch(clearMetrics());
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

  static login(data: any) {
    return DefaultController.post(`/auth/login`, data);
  }
}

export default AuthController;
