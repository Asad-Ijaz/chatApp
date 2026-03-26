import { GLOBAL_CONST } from "./global.consts";

export const TEMP_SESSION_STATUS = {
  OTP_SENT: "OTP_SENT",
  OTP_VERIFIED: "OTP_VERIFIED",
  OTP_EXPIRED: "OTP_EXPIRED"
};
export const TEMP_SESSION_TYPE = {
  REGISTER: "send-otp-email-verification",
  FORGOT_PASSWORD: "send-otp-forgot-password",
  UPDATE_EMAIL: "send-otp-update-email"
};
export const FEATURES = {
  [GLOBAL_CONST.FEATURES.QUERY]: "QUERY",
  [GLOBAL_CONST.FEATURES.REVIEW]: "REVIEW",
  [GLOBAL_CONST.FEATURES.EMBEDDED]: "EMBEDDED",
  [GLOBAL_CONST.FEATURES.BOOST]: "BOOST"
};
