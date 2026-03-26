"use client";

import React, { startTransition, useState } from "react";
import { useRouter } from "nextjs-toploader/app";
import { useAuth } from "../../../lib/hooks/authHook";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import VerifyOtpForm from "../../../components/shared/verifyOtpForm";

const VerifyResetPasswordOtp = () => {
  const router = useRouter();

  const [verifyProcessing, setVerifyProcessing] = useState(false);
  const [resendProcessing, setResendProcessing] = useState(false);
  const [resetTimerTrigger, setResetTimerTrigger] = useState(0);

  const { handleResendOTP, session, handleVerifyOtpForResetPassword } =
    useAuth();
  console.log(session, "session");
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setVerifyProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");
      setVerifyProcessing(false);
      ToastController.success(payload || "OTP verified successfully.");
      startTransition(() => {
        router.push(payload?.route || "/sign-in");
      });
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      setVerifyProcessing(false);
      ToastController.error(payload || "OTP verification failed.");
    },
  };
  const functionCallBackResendOTP: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setResendProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");
      setResendProcessing(false);
      ToastController.success(payload || "OTP resend successfully.");
      setResetTimerTrigger((prev) => prev + 1);
      router.push("/reset-password");
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      setResendProcessing(false);
      ToastController.error(payload || "OTP resend failed.");
    },
  };

  const handleResendOTPHandler = () => {
    if (resendProcessing) {
      return;
    }
    handleResendOTP({}, (status: string, data: any) => {
      const callback =
        functionCallBackResendOTP[
          status as keyof typeof functionCallBackResendOTP
        ] || (() => {});
      if (callback) {
        callback(data);
      }
    });
  };
  const onSubmit = async (values: any) => {
    const apiPayload = {
      userOtp: values?.otp,
    };
    console.log("OTP submitted:", values);
    handleVerifyOtpForResetPassword(apiPayload, (status: string, data: any) => {
      const callback =
        functionCallBack[status as keyof typeof functionCallBack] || (() => {});
      if (callback) {
        callback(data);
      }
    });
  };
  return (
    <VerifyOtpForm
      onSubmit={onSubmit}
      handleResendOTPHandle={handleResendOTPHandler}
      processing={resendProcessing}
      verifyProcessing={verifyProcessing}
      resetTimerTrigger={resetTimerTrigger}
    />
  );
};

export default VerifyResetPasswordOtp;
