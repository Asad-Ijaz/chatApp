import axios from "axios";
import AuthController from "../controllers/authController";

const baseURL = process.env.NEXT_PUBLIC_API_URL;

export const apiClient = axios.create({
  baseURL: baseURL?.endsWith("/") ? baseURL : `${baseURL}/`,
});
apiClient.interceptors.request.use(
  (config) => {
    const persistData = AuthController.getSession();

    if (persistData?.accessToken && !config.headers.Authorization) {
      config.headers[`Authorization`] = `Bearer ${persistData.accessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response: any) => {
    const persistData = AuthController.getSession();
    console.log(response, persistData, "what is data");
    if (persistData?.accessToken) {
      if (response?.data?.error?.message.includes("jwt expired")) {
        AuthController.logout();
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
      // Use setTimeout to ensure logout happens after current execution context
      // This is especially important on page refresh
      setTimeout(() => {
        AuthController.logout();
        // Force page reload to ensure clean state on refresh
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }, 0);
    }

    return Promise.reject(error);
  }
);
