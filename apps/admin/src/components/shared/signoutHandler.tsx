"use client";
import React, { startTransition, useState } from "react";
import { useAuth } from "../../lib/hooks/authHook";
import { CALLBACK_STATUS } from "../../lib/utils/const/callback.consts";
import ToastController from "../../lib/controllers/toastController";
import { useRouter } from "nextjs-toploader/app";
import { disconnectSocket } from "../../lib/config/socket";

export const signoutHandler = () => {
  const router = useRouter();
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setLoading(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (data: any) => {
      ToastController.success("Logged out successfully.");
      startTransition(() => {
        router.push("/sign-in");
      });
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };
  const { handleLogout } = useAuth();
  const [loading, setLoading] = useState(false);
  const handleSignOut = () => {
    disconnectSocket();
    handleLogout((status, payload) => {
      console.log(status, payload, "status, payload");
      const callback = functionCallBack[status];
      if (callback) {
        callback(payload);
      }
    });
  };
  return { handleSignOut };
};
