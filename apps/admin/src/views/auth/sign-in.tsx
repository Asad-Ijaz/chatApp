"use client";

import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRouter } from "nextjs-toploader/app";
import { Typography } from "@/components/shared/typography";
import {
  MLPEmailIcon,
  MLPLogoIcon,
  MLPPasswordIcon,
} from "@/components/shared/icons";
import { useAuth } from "../../lib/hooks/authHook";
import { CALLBACK_STATUS } from "../../lib/utils/const";
import ToastController from "../../lib/controllers/toastController";

// Validation Schema
const signInSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const SignInView = () => {
  const router = useRouter();
  const { handleLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setLoading(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (data: any) => {
      ToastController.success("Logged in successfully.");

      router.push("/");
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: signInSchema,
    onSubmit: async (values) => {
      handleLogin(values, (status, payload) => {
        const callback = functionCallBack[status];
        if (callback) {
          callback(payload);
        }
      });
    },
  });

  return (
    <div className="max-w-[550px] w-full mx-auto p-6    ">
      <div className="flex flex-col gap-2 text-center mb-10">
        <Typography variant="TSemibold24" className="text-black font-acorn">
          Sign In
        </Typography>
        <Typography variant="TMedium16" className="text-grey">
          Sign in to your account to continue
        </Typography>
      </div>

      <form onSubmit={formik.handleSubmit} className="flex flex-col gap-6">
        <div className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            icon={<MLPEmailIcon />}
            className="bg-background "
            errorClassName="!bottom-[-26px]"
            error={
              formik.touched.email && formik.errors.email
                ? formik.errors.email
                : undefined
            }
            {...formik.getFieldProps("email")}
          />
        </div>

        <div className="space-y-4">
          <Input
            type="password"
            placeholder="Password"
            icon={<MLPPasswordIcon />}
            className="bg-background "
            errorClassName="!bottom-[-26px]"
            error={
              formik.touched.password && formik.errors.password
                ? formik.errors.password
                : undefined
            }
            {...formik.getFieldProps("password")}
          />
        </div>

        <Button
          type="submit"
          loading={loading}
          className="w-full mt-4  "
          disabled={formik.isSubmitting || !formik.isValid}
        >
          Sign In
        </Button>
      </form>
    </div>
  );
};

export default SignInView;
