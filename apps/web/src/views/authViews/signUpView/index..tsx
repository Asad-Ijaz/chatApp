"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import AuthViewsHeading from "../../../components/shared/authViewsHeading";
import { Typography } from "@repo/ui/components/shared/typography";
import { signUpValidationSchema } from "../../../lib/validations";
import AuthContentLayout from "../authContentLayout";
import Link from "next/link";
import { Building2Icon } from "lucide-react";
import {
  MLPEmailIcon,
  MLPGoogleIcon,
  MLPPasswordIcon,
  MLPUser1Icon,
  MLPUserIcon,
  
} from "@/components/shared/icons";
import Image from "next/image";
import {
  calculatePasswordStrength,
  getStrengthColor,
  getStrengthText,
} from "@/lib/helperFunction";

import { useRouter } from "nextjs-toploader/app";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import { useAuth } from "../../../lib/hooks/authHook";
import { Checkbox } from "@/components/ui/checkbox";

const SignUpView = () => {
  const router = useRouter();
  const { handleRegister } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.success(payload || "Account created successfully.");
      router.push("/verify-otp");
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };
  interface SignUpFormValues {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    privacy?: boolean;
    institution?: string;
  }
  const formik = useFormik<SignUpFormValues>({
    initialValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      privacy: false,
      institution: "",
    },
    validationSchema: signUpValidationSchema,
    onSubmit: async (values) => {
      const apiPayload = {
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        institution: values.institution,
      };
      console.log(values, "values");
      handleRegister(apiPayload, (status: string, data: any) => {
        const callback =
          functionCallBack[status as keyof typeof functionCallBack] ||
          (() => {});
        if (callback) {
          callback(data);
        }
      });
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
    <AuthContentLayout
      title="Oncology Resident"
      description="Evidence Based Strategies to Learn & Pass FRCR Exams"
    >
      <Link href="/" className="cursor-pointer">
        <div className=" 2xl:max-w-[160px] max-w-[120px] mx-auto w-full  md:hidden block mb-7 ">
          <Image
            src="/assets/images/blackLogo.png"
            alt="logo"
            width={160}
            height={72}
            className="w-full h-full object-cover"
          />
        </div>
      </Link>
      <div className=" flex flex-col gap-[50px]   ">
        <AuthViewsHeading
          title="Create Account"
          description="Enjoy full access to our free tools immediately after signup."
        />

        <form id="signup-form" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4 sm:gap-[24px]  ">
            <div>
              <Input
                {...getFieldProps("fullName")}
                id="fullName"
                type="text"
                label="Full Name"
                placeholder="Enter your full name.."
                className="!bg-background"
                autoComplete="fullName"
                labelClassName="!text-left"
                icon={<MLPUser1Icon color="#8D8D8B" />}
                error={
                  errors.fullName && touched.fullName ? errors.fullName : ""
                }
              />
            </div>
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
                icon={<MLPEmailIcon color="#8D8D8B" />}
                error={errors.email && touched.email ? errors.email : ""}
              />
            </div>
            <Input
                {...getFieldProps("institution")}
                id="institution"
                type="text"
                label="Institution"
                placeholder="Enter your institution.."
                className="!bg-background"
                autoComplete="institution"
                labelClassName="!text-left"
                icon={<Building2Icon color="#8D8D8B" />}
                error={
                  errors.institution && touched.institution ? errors.institution : ""
                }
              />
            <div className="flex relative flex-col gap-4">
              <Input
                {...getFieldProps("password")}
                id="password"
                type="password"
                className="!bg-background"
                label="New Password"
                placeholder="Enter your password.."
                icon={<MLPPasswordIcon color="#8D8D8B" />}
                error={
                  errors.password && touched.password ? errors.password : ""
                }
                onChange={(event) => handlePasswordChange(event, handleChange)}
                onFocus={handlePasswordFocus}
                onBlur={(event) => handlePasswordBlur(event, handleBlur)}
              />
              {passwordFocused && (
                <div className="flex flex-col relative  items-center  gap-2">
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
              className="!bg-background"
              icon={<MLPPasswordIcon color="#8D8D8B" />}
              placeholder="Enter your  password"
              error={
                errors.confirmPassword && touched.confirmPassword
                  ? errors.confirmPassword
                  : ""
              }
            />
          </div>

          <div className="flex items-center gap-[10px] mt-4 ">
            <Checkbox
              {...getFieldProps("privacy")}
              className="    "
              label=" Confirmation message to give consent to your privacy."
            />
          </div>
        </form>
        <div className="flex flex-col 2xl:gap-[30px] gap-4  ">
          <Button
            type="submit"
            form="signup-form"
            className="cursor-pointer"
            loading={processing}
          >
            Register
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
            onClick={() => {
              router.push("/api/auth/google");
            }}
            variant={"outline"}
            className="cursor-pointer    "
          >
            <MLPGoogleIcon className="size-7" /> Continue with Google
          </Button>

          <div className="flex items-center justify-center gap-[5px] font-ttCommons">
            <span className="text-grey font-normal text-sm">
              Already have an account?
            </span>
            <Link
              href="/sign-in"
              className="text-reference  text-base font-semibold"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </AuthContentLayout>
  );
};

export default SignUpView;
