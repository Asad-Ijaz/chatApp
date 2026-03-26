import axios from "axios";
import AuthController from "../../controllers/authController";
import store from "../../lib/store";
// import { APP_BASE_URL } from "@repo/ui/utils/const";

// Global router instance that can be set from components
let routerInstance: any = null;

// Function to set router instance (called from app provider or layout)
export const setRouterInstance = (router: any) => {
  routerInstance = router;
};

// Navigation helper that uses Next.js router programmatically
const navigateTo = (path: string) => {
  if (typeof window !== "undefined") {
    // Use router instance if available
    if (routerInstance && typeof routerInstance.push === "function") {
      routerInstance.push(path);
    } else {
      // Fallback: use window.location
      window.location.href = path;
    }
  }
};

// Use Next.js API proxy to avoid CORS - routes through /api/*
export const apiClient = axios.create({
  baseURL: "https://api-theoncologyregistrar-dev-97f246982b4c.herokuapp.com",
});

apiClient.interceptors.request.use(
  (config) => {
    // First check Redux store for accessToken (for verify-otp after signup)
    const reduxState = store.getState();
    const reduxAccessToken = reduxState?.Auth?.user?.accessToken;
    console.log(reduxAccessToken, "@reduxAccessToken");
    // Then check session cookie
    const sessionData = AuthController.getSession();
    const sessionAccessToken = sessionData?.accessToken;

    // Use Redux token if available, otherwise use session token
    const accessToken = reduxAccessToken || sessionAccessToken;

    if (accessToken && !config.headers.Authorization) {
      config.headers[`Authorization`] = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response: any) => {
    // Check Redux first, then session
    const reduxState = store.getState();
    const reduxAccessToken = reduxState?.Auth?.user?.accessToken;
    const sessionData = AuthController.getSession();
    const sessionAccessToken = sessionData?.accessToken;
    const accessToken = reduxAccessToken || sessionAccessToken;

    if (accessToken) {
      console.log("response in api config", response);
      if (
        response?.data?.error?.message == "jwt expired" ||
        response?.data?.error?.message == "JWT Expired, your jwt is expired."
      ) {
        AuthController.logout();
        navigateTo("/");
      } else {
        return response;
      }
    } else {
      return response;
    }
  },
  (error) => {
    console.error("❌ Response Error:", {
      message: error?.message,
      response: error?.response,
      config: error?.config,
    });

    // Check for 403 status in both HTTP status and response data

    const dataStatus = error?.response?.data?.status;
    const is403 = dataStatus === 403;

    console.log("Status check:", { dataStatus, is403 });

    if (is403) {
      AuthController.logout();
      // Use Next.js router for navigation
      navigateTo("/sign-in");
    }

    return Promise.reject(error);
  }
);
