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
  },
);

function isUnauthorizedSessionPayload(error: {
  response?: {
    status?: number;
    data?: { status?: unknown; message?: unknown };
  };
}): boolean {
  const http = error?.response?.status;
  if (http !== 403) return false;
  const data = error?.response?.data;
  if ((data?.status as number | undefined) !== 403) return false;
  const msg = typeof data?.message === "string" ? data.message.trim() : "";
  // ecommerce-backend auth `tokenErrorResponse`: only logout on real JWT/session rejects
  const authSessionMessages =
    /^authorization\b/i.test(msg) ||
    /token is missing$/i.test(msg) ||
    /invalid\s+or\s+expired\s+token/i.test(msg) ||
    /invalid\s+token\s+and\s+user/i.test(msg);
  return authSessionMessages;
}

apiClient.interceptors.response.use(
  (response: any) => {
    const persistData = AuthController.getSession();
    console.log(response, persistData, "what is data");
    if (!persistData?.accessToken) {
      return response;
    }
    const expiryMsg =
      typeof response?.data?.error?.message === "string"
        ? response.data.error.message
        : "";
    if (expiryMsg.includes("jwt expired")) {
      AuthController.logout();
      return Promise.reject(new Error("Session expired"));
    }
    return response;
  },
  (error) => {
    console.error("❌ Response Error:", {
      message: error?.message,
      response: error?.response,
      config: error?.config,
    });

    if (isUnauthorizedSessionPayload(error)) {
      setTimeout(() => {
        AuthController.logout();
        if (typeof window !== "undefined") {
          window.location.href = "/sign-in";
        }
      }, 0);
    }

    return Promise.reject(error);
  },
);
