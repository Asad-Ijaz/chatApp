import { Typography } from "@/components/shared/typography";
import { InputOTP, InputOTPSlot } from "@/components/ui/input-otp";
import AuthViewsHeading from "./authViewsHeading";
import { MLPFullLogoIcon } from "@/components/shared/icons";
import React, { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import { Button } from "@repo/ui/components/ui/button";
import { useRouter } from "nextjs-toploader/app";
import * as Yup from "yup";
import { ThreeDots } from "react-loader-spinner";

interface VerifyOtpFormProps {
  handleResendOTPHandle?: () => void;
  processing?: boolean;
  onSubmit: (values: { otp: string }) => void | Promise<void>;
  verifyProcessing?: boolean;
  router?: any;
  resetTimerTrigger?: number; // Increment this to reset the timer
}

const VerifyOtpForm = ({
  handleResendOTPHandle,
  processing = false,
  onSubmit,
  verifyProcessing = false,
  resetTimerTrigger,
  router,
}: VerifyOtpFormProps) => {
  const routerInstance = router || useRouter();
  const INITIAL_TIMER = 300; // 5 minutes in seconds (5 * 60 = 300)
  const [otpValue, setOtpValue] = useState("");
  const [timer, setTimer] = useState(INITIAL_TIMER);

  // Reset timer when resetTimerTrigger changes
  useEffect(() => {
    if (resetTimerTrigger !== undefined && resetTimerTrigger > 0) {
      setTimer(INITIAL_TIMER);
    }
  }, [resetTimerTrigger]);
  interface OtpFormValues {
    otp: string;
  }
  console.log("slsl", "otpValue");
  const otpValidationSchema = Yup.object({
    otp: Yup.string()
      .required("OTP is required")
      .length(6, "OTP must be exactly 6 digits")
      .matches(/^\d+$/, "OTP must contain only numbers"),
  });

  const formik = useFormik<OtpFormValues>({
    initialValues: {
      otp: "",
    },
    validationSchema: otpValidationSchema,
    onSubmit,
  });

  useEffect(() => {
    if (timer <= 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timer]);

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  }, [timer]);

  const { handleSubmit } = formik;
  return (
    <div className="min-h-screen w-full bg-background  lg:px-10 sm:px-8 px-4 ">
      <div className="w-full   min-h-[calc(100vh-0px)] flex flex-col items-center justify-center">
        <div className="w-full 2xl:py-[60px] py-[30px]">
          <div className="  max-w-[160px]   mx-auto w-full     ">
            <MLPFullLogoIcon className="!size-[160px]" />
          </div>
        </div>
        <div className="flex w-full flex-col 2xl:gap-[60px] gap-[30px]  ">
          <AuthViewsHeading
            title="Verification Code"
            description="Enter verification code to reset password. "
          />
          <div className="max-w-[586px] w-full mx-auto  ">
            <form
              id="otp-form"
              onSubmit={handleSubmit}
              className="flex flex-col 2xl:gap-[60px] gap-[30px]"
            >
              <Typography
                variant="TMedium16"
                className="text-black text-center"
              >
                {formattedTime}
              </Typography>

              <div className="flex flex-col items-center">
                <InputOTP
                  maxLength={6}
                  value={otpValue}
                  onChange={(value) => {
                    setOtpValue(value);
                    formik.setFieldValue("otp", value);
                  }}
                >
                  {[...Array(6)].map((_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      placeholder="-"
                      className="placeholder:text-grey 2xl:w-[60px] 2xl:h-[60px] sm:w-[55px] sm:h-[55px] w-[45px] h-[45px] rounded-full border-grey border   !2xl:text-lg !text-base !text-black font-ttCommons"
                    />
                  ))}
                </InputOTP>
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  className="text-grey  text-base font-Regular font-acorn disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  onClick={() => {
                    if (handleResendOTPHandle && (timer === 0 || !processing)) {
                      handleResendOTPHandle();
                    }
                  }}
                  disabled={timer > 0 || processing}
                >
                  {processing && (
                    <ThreeDots color="#616161" height={10} width={10} />
                  )}
                  {processing ? "Resending..." : "Resend Code"}
                </button>
              </div>
              <div className="flex flex-row gap-5 2xl:mt-10 mt-5  ">
                <Button
                  type="button"
                  //   variant={"outline"}
                  className="  !min-w-[117px] bg-card text-grey  "
                  onClick={() => routerInstance.back()}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  form="otp-form"
                  loading={verifyProcessing}
                  className="flex-1"
                  disabled={otpValue.length !== 6 || verifyProcessing}
                  // onClick={() => router.push("/reset-password")}
                >
                  {"Verify"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtpForm;
