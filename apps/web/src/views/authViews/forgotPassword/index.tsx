"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import Image from "next/image";
import { useRouter } from "nextjs-toploader/app";
import { MLPEmailIcon } from "@/components/shared/icons";
import { forgotPasswordValidationSchema } from "../../../lib/validations";
import AuthViewsHeading from "../../../components/shared/authViewsHeading";
import { useAuth } from "../../../lib/hooks/authHook";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";

const ForgotPasswordView = () => {
  const router = useRouter();
  const { handleForgotPassword } = useAuth();
  const [processing, setProcessing] = useState(false);

  const functionCallBackResendOTP: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");
      setProcessing(false);
      ToastController.success(payload || " ");
      router.push("/verify-reset-password");
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      setProcessing(false);
      ToastController.error(payload || "");
    },
  };
  interface ForgotPasswordFormValues {
    email: string;
  }
  const formik = useFormik<ForgotPasswordFormValues>({
    initialValues: {
      email: "",
    },
    validationSchema: forgotPasswordValidationSchema,
    onSubmit: (values: ForgotPasswordFormValues) => {
      console.log("Login submitted:", values);
      handleForgotPassword(values, (status: string, data: any) => {
        const callback =
          functionCallBackResendOTP[status] ||
          functionCallBackResendOTP[CALLBACK_STATUS.ERROR];
        callback && callback(data);
      });
    },
  });

  const { values, errors, touched, getFieldProps, handleSubmit, isSubmitting } =
    formik;

  return (
    <div className="min-h-screen w-full bg-background  lg:px-10 sm:px-8 px-4 ">
      <div className="w-full max-w-[586px]  mx-auto py-10    min-h-[calc(100vh-0px)]  flex items-center justify-center">
        <div className="flex flex-col 2xl:gap-[60px] gap-[30px]   w-full ">
          <div className="w-full 2xl:py-[60px] py-[30px]">
            <div className="  max-w-[160px]  mx-auto w-full     ">
              <Image
                src="/assets/images/blackLogo.png"
                alt="logo"
                width={160}
                height={72}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <AuthViewsHeading
            title="Forgot Password"
            description="Enter your email to receive verification code. "
          />

          <form
            onSubmit={handleSubmit}
            className="flex flex-col 2xl:gap-[100px]  gap-[50px] "
          >
            <div className="flex flex-col md:gap-[30px] gap-6">
              <Input
                {...getFieldProps("email")}
                id="email"
                type="email"
                label="Email"
                placeholder="Enter your e-mail.."
                autoComplete="email"
                labelClassName="!text-left"
                className="!bg-background"
                icon={<MLPEmailIcon />}
                error={errors.email && touched.email ? errors.email : ""}
              />
            </div>
            <div className="flex flex-row gap-5   ">
              <Button
                type="button"
                //   variant={"outline"}
                className="  !min-w-[117px] bg-card text-grey  "
                onClick={() => router.push("/sign-in")}
              >
                Back
              </Button>
              <Button type="submit" loading={processing} className="flex-1  ">
                {"Send"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordView;
