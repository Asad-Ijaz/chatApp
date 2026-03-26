"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import Image from "next/image";
import { useRouter } from "nextjs-toploader/app";
import { MLPPasswordIcon } from "@/components/shared/icons";
import { resetPasswordValidationSchema } from "../../../lib/validations";
import AuthViewsHeading from "../../../components/shared/authViewsHeading";
import {
  calculatePasswordStrength,
  getStrengthColor,
  getStrengthText,
} from "@/lib/helperFunction";
import { Typography } from "@/components/shared/typography";
import CongratulationModal from "../congratulationModal";
import { CALLBACK_STATUS } from "../../../lib/const";
import { useAuth } from "../../../lib/hooks/authHook";
import ToastController from "../../../controllers/toastController";

const ResetPasswordView = () => {
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showCongratulationModal, setShowCongratulationModal] = useState(false);
  const router = useRouter();

  const { handleResetPassword } = useAuth();
  const [processing, setProcessing] = useState(false);

  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");
      setProcessing(false);
      ToastController.success(payload || " ");
      setShowCongratulationModal(true);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      setProcessing(false);
      ToastController.error(payload || "");
    },
  };
  interface ResetPasswordFormValues {
    password: string;
    confirmPassword: string;
  }
  const formik = useFormik<ResetPasswordFormValues>({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validationSchema: resetPasswordValidationSchema,
    onSubmit: (values: ResetPasswordFormValues) => {
      console.log("Login submitted:", values);
      handleResetPassword(
        { newPassword: values?.password },
        (status: string, data: any) => {
          const callback =
            functionCallBack[status] || functionCallBack[CALLBACK_STATUS.ERROR];
          callback && callback(data);
        }
      );
    },
  });

  const handlePasswordFocus = () => setPasswordFocused(true);

  const handlePasswordBlur = (event: any, handleBlur: any) => {
    if (event.target.value === "") {
      setPasswordFocused(false);
    }
    handleBlur(event);
  };

  const handlePasswordChange = (event: any, handleChange: any) => {
    const password = event.target.value;
    setPasswordStrength(calculatePasswordStrength(password));
    handleChange(event);
  };
  const {
    values,
    errors,
    touched,
    getFieldProps,
    handleSubmit,
    isSubmitting,
    handleChange,
    handleBlur,
  } = formik;

  return (
    <div className="min-h-screen w-full bg-background  lg:px-10 sm:px-8 px-4 ">
      <div className="w-full max-w-[586px]  mx-auto   min-h-[calc(100vh-0px)] flex items-center justify-center">
        <div className="flex flex-col 2xl:gap-[60px] gap-[30px] w-full ">
         
          <div className="w-full 2xl:py-[60px] py-[30px]">
            <div className=" max-w-[160px]   mx-auto w-full     ">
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
            title="Reset Password"
            description="Enter to create new password. "
          />
          <form
            onSubmit={handleSubmit}
            className="flex flex-col 2xl:gap-[60px] gap-[30px]"
          >
            <div className="flex flex-col  gap-[30px]    ">
              <div className="flex relative flex-col gap-4">
                <Input
                  {...getFieldProps("password")}
                  id="password"
                  type="password"
                  label="New Password"
                  placeholder="Enter your password.."
                  className="!bg-background"
                  icon={<MLPPasswordIcon color="#8D8D8B" />}
                  error={
                    errors.password && touched.password ? errors.password : ""
                  }
                  onChange={(event) =>
                    handlePasswordChange(event, handleChange)
                  }
                  onFocus={handlePasswordFocus}
                  onBlur={(event) => handlePasswordBlur(event, handleBlur)}
                />
                {passwordFocused && (
                  <div className="flex flex-col relative  items-center  mb-4 gap-2">
                    <div className="flex relative w-full gap-1">
                      {[...Array(4)].map((_, index) => (
                        <div
                          key={index}
                          className={`flex-1 h-[3px] rounded-full ${
                            index < passwordStrength
                              ? getStrengthColor(passwordStrength)
                              : "bg-black/10"
                          }`}
                        ></div>
                      ))}
                    </div>
                    <Typography
                      variant="TMedium14"
                      className={`absolute left-0 mt-2 text-darkGrey`}
                    >
                      Password Strength:{" "}
                      <span
                        className={`${getStrengthText(passwordStrength).color}`}
                      >{`${getStrengthText(passwordStrength).text}`}</span>
                    </Typography>
                  </div>
                )}
              </div>
              <Input
                {...getFieldProps("confirmPassword")}
                id="confirmPassword"
                type="password"
                label="Confirm Password"
                className="!bg-background "
                icon={<MLPPasswordIcon color="#8D8D8B" />}
                placeholder="Enter your  password"
                error={
                  errors.confirmPassword && touched.confirmPassword
                    ? errors.confirmPassword
                    : ""
                }
              />
            </div>
            <div className="flex flex-row   2xl:mt-10 mt-5">
              <Button
                type="submit"
                loading={processing}
                className="  !min-w-[117px] w-full    "
              >
                Confirm
              </Button>
            </div>
          </form>
        </div>
        {showCongratulationModal && (
          <CongratulationModal
            open={showCongratulationModal}
            onClose={() => setShowCongratulationModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default ResetPasswordView;
