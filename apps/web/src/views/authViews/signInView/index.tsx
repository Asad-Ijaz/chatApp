"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import AuthViewsHeading from "../../../components/shared/authViewsHeading";
import { Typography } from "@repo/ui/components/shared/typography";
import { loginValidationSchema } from "../../../lib/validations";
import AuthContentLayout from "../authContentLayout";
import Link from "next/link";
import { Checkbox } from "@repo/ui/components/ui/checkbox";
import {
  MLPEmailIcon,
  MLPGoogleIcon,
  MLPLogoIcon,
  MLPPasswordIcon,
} from "@/components/shared/icons";
import Image from "next/image";
import { useAuth } from "../../../lib/hooks/authHook";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import { useRouter } from "nextjs-toploader/app";
import { consumePostAuthRedirect } from "../../../lib/utils/redirectUtils";

const LoginView = () => {
  const { handleLogin, handleSyncProfile } = useAuth();
  const [processing, setProcessing] = useState(false);
  const router = useRouter();
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: async (payload: any) => {
      console.log(payload, "payload");
      ToastController.success(payload || "Login successful.");

      // Clear sidebar state to ensure it starts uncompressed on login
      if (typeof window !== "undefined") {
        localStorage.removeItem("sidebar_compress_state");
      }

      // Sync profile to get complete user data after login
      const profileData = await handleSyncProfile();
      console.log(profileData, "sync profile data after login");

      // Check if there's a stored redirect URL (e.g., from clicking a plan button)
      const redirectUrl = consumePostAuthRedirect();
      if (redirectUrl) {
        console.log("Redirecting to stored URL:", redirectUrl);
        router.push(redirectUrl);
      } else {
        // Default redirect to dashboard
        router.push("/dashboard");
      }
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.error(payload || "Login failed.");
      setProcessing(false);
    },
  };
  interface LoginFormValues {
    email: string;
    password: string;
    rememberMe: boolean;
  }
  const formik = useFormik<LoginFormValues>({
    initialValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
    validationSchema: loginValidationSchema,
    onSubmit: async (values: LoginFormValues) => {
      const apiPayload = {
        email: values.email,
        password: values.password,
      };
      console.log("Login submitted:", values);
      handleLogin(apiPayload, (status: string, data: any) => {
        const callback =
          functionCallBack[status as keyof typeof functionCallBack] ||
          (() => { });
        if (callback) {
          callback(data);
        }
      });
    },
  });

  const { errors, touched, getFieldProps, handleSubmit, } =
    formik;

  return (
    <AuthContentLayout
      title={`Evidence based strategies to learn, pass FRCR exams and excel in your training`}
      description=""
    >
      <Link href="/" className="cursor-pointer">
      <div className=" max-w-[160px]  mx-auto w-full  md:hidden block mb-7 ">
          <MLPLogoIcon className="size-[160px] " />
        </div>
      </Link>
      {/* <div className="  mx-auto w-full  md:hidden block mb-7 ">
        <Image
          src="/assets/images/blackLogo.png"
          alt="logo"
          width={160}
          height={72}
          className="w-full h-full object-cover"
        />
      </div> */}
      <div className=" flex flex-col 2xl:gap-[100px] sm:gap-[50px] gap-[30px] ">
        <AuthViewsHeading
          title="Sign in to continue"
          description="Join and explore more features"
        />

        <form id="login-form" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4 sm:gap-[24px]  ">
            <div>
              <Input
                {...getFieldProps("email")}
                id="email"
                type="email"
                label="Email"
                placeholder="Enter your e-mail.."
                className="!bg-background"
                autoComplete="email"
                labelClassName="!text-left"
                icon={<MLPEmailIcon />}
                error={errors.email && touched.email ? errors.email : ""}
              />
            </div>

            <div>
              <Input
                {...getFieldProps("password")}
                id="password"
                type="password"
                label="Password"
                placeholder="Enter your password.."
                className="!bg-background"
                autoComplete="new-password"
                icon={<MLPPasswordIcon color="#8D8D8B" />}
                error={
                  errors.password && touched.password ? errors.password : ""
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-sm mt-5 ">
            <Checkbox
              {...getFieldProps("rememberMe")}
              className="    "
              label="Remember me"
            />

            <Typography
              variant="TRegular16"
              className=" text-grey cursor-pointer"
            >
              <Link
                href="/forgot-password"
                className="text-grey cursor-pointer"
              >
                Forgot password?
              </Link>
            </Typography>
          </div>
        </form>
        <div className="flex flex-col 2xl:gap-[30px] gap-4  ">
          <Button
            type="submit"
            form="login-form"
            loading={processing}
            className="cursor-pointer"
          >
            Login
          </Button>
          <div className="flex items-center w-full">
            <div className="w-[45%] h-[1px] bg-black/10"></div>
            <div className="text-grey w-[10%] font-semibold text-sm text-center font-ttCommons">
              or
            </div>
            <div className="w-[45%] h-[1px] bg-black/10"></div>
          </div>
          <Button
            type="button"
            variant={"outline"}
            className="cursor-pointer    "
            onClick={() => {
              router.push("/api/auth/google");
            }}
          >
            <MLPGoogleIcon className="size-7" /> Sign in with Google
          </Button>

          <div className="flex items-center justify-center gap-[5px] font-ttCommons">
            <span className="text-grey font-normal  text-sm">
              {`Don't have an account?`}
            </span>
            <Link
              href="/sign-up"
              className="text-reference  text-base font-semibold"
            >
              {`Create Account`}
            </Link>
          </div>
        </div>
      </div>
    </AuthContentLayout>
  );
};

export default LoginView;
