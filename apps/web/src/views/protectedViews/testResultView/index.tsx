"use client";
import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPFlagIcon,
} from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useTestResult } from "../../../lib/hooks/useTests";
import { Skeleton } from "@/components/ui/skeleton";
import AttemptedAndFlagQuestionsTab from "./attemptedAndFlagQuestionsTab";
import { useQueryParams } from "@repo/ui/lib/helperFunction";
import SplashLoader from "@/components/shared/splashLoader";
const TestResultView = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const { deleteParams } = useQueryParams();
  const [tabValue, setTabValue] = useState<string>("1");
  const prevTabValueRef = useRef<string>(tabValue);
  const testTopicId = params?.topic as string;
  const page: number = Number(searchParams?.get("page")) || 1;

  // Remove page parameter when tab changes
  useEffect(() => {
    // Only remove page if tab actually changed (not on initial mount)
    if (prevTabValueRef.current !== tabValue) {
      if (searchParams?.get("page")) {
        deleteParams(["page"]);
      }

      prevTabValueRef.current = tabValue;
    }
  }, [tabValue, deleteParams, searchParams]);
  const attemptedQuestionsQueryParams = {
    attemptedLimit: 10,
    attemptedPage: page,
  };
  const flaggedQuestionsQueryParams = {
    flaggedLimit: 10,
    flaggedPage: page,
  };
  const queryParams =
    tabValue === "1"
      ? attemptedQuestionsQueryParams
      : flaggedQuestionsQueryParams;
  const { testResult, isLoading, isParamsLoading } = useTestResult(
    testTopicId,
    queryParams
  );
  console.log(testResult, "testResult");
  const resultData = [
    {
      label: "Total Questions",
      value: testResult?.totalQuestions || 0,
      iconBgColor: "bg-primary",
      iconContent: <span className="font-semibold text-lg">?</span>,
    },
    {
      label: "Attempted Questions",
      value: testResult?.attemptedQuestionsCount || 0,
      iconBgColor: "bg-accent2",
      iconContent: <MLPCheckIcon />,
    },
    {
      label: "Correct Answers",
      value: testResult?.correctQuestions || 0,
      iconBgColor: "bg-accent3",
      iconContent: <MLPCheckIcon />,
    },

    {
      label: "Incorrect Answers",
      value: testResult?.incorrectQuestions || 0,
      iconBgColor: "bg-loss",
      iconContent: <MLPCloseIcon />,
    },

    {
      label: "Flagged Questions",
      value: testResult?.flaggedQuestionsCount || 0,
      iconBgColor: "bg-loss",
      iconContent: <MLPFlagIcon />,
    },
  ];
  if (isLoading) {
    return <SplashLoader isOval={true} />;
  }
  return (
    <>
      <div className="2xl:px-[50px] md:px-[30px] px-4 pt-5">
        <div className="rounded-[24px]  bg-card">
          <div className=" sm:p-[30px] p-4 flex flex-col sm:gap-5 gap-4  ">
            <div className="flex items-center gap-[10px] ">
              <Typography variant="TMedium18" className="max-w-max w-full">
                Test Result
              </Typography>

              <Typography
                variant="TRegular16"
                className="px-3 bg-primary text-black rounded-[16px] "
              >
                Pass mark = 65%
              </Typography>
            </div>
            <div className="flex  flex-col  gap-4 p-5 bg-background rounded-[12px] ">
              <div className="flex flex-col items-center gap-[10px] justify-center ">
                {isLoading ? (
                  <Skeleton className="w-[60px] h-[60px] rounded-full" />
                ) : (
                  <>
                    <div
                      className={`w-[60px] h-[60px] rounded-full   flex items-center justify-center ${testResult?.isPass ? "bg-accent3" : "bg-red-400"}`}
                    >
                      {testResult?.isPass ? (
                        <MLPCheckIcon color="#000" />
                      ) : (
                        <MLPCloseIcon color="#000" />
                      )}
                    </div>
                    <Typography
                      variant="TMedium16"
                      className="text-darkGrey max-w-max w-full text-center"
                    >
                      Your Result
                      <div className="w-full h-[1px] bg-black/10 mt-4"></div>
                    </Typography>
                  </>
                )}
              </div>
              {isLoading ? (
                <Skeleton className="w-[100px] mx-auto h-[30px] rounded-[12px]  " />
              ) : (
                <Typography
                  variant="TMedium18"
                  className="text-center !font-acorn"
                >
                  {testResult?.isPass ? "Passed" : "Failed"}
                </Typography>
              )}
            </div>
            <div className="grid lg:grid-cols-5 grid-cols-2 sm:gap-5 gap-[10px] ">
              {resultData?.map((item, index) => (
                <div
                  key={index}
                  className="flex  flex-col  gap-4 p-5 bg-background rounded-[12px] "
                >
                  <div className="flex flex-col items-center gap-[10px] justify-center ">
                    <div
                      className={`w-6 h-6 rounded-full ${item.iconBgColor} flex items-center justify-center`}
                    >
                      {item.iconContent}
                    </div>
                    <Typography
                      variant="TMedium16"
                      className="text-darkGrey max-w-max w-full text-center"
                    >
                      {item.label}
                      <div className="w-full h-[1px] bg-black/10 mt-4"></div>
                    </Typography>
                  </div>
                  <Typography variant="TMedium18" className="text-center">
                    {item.value}
                  </Typography>
                </div>
              ))}
            </div>

            {/* </div> */}
          </div>
          <AttemptedAndFlagQuestionsTab
            data={testResult}
            isLoading={isParamsLoading}
            onChange={(value: string) => setTabValue(value)}
          />
        </div>
      </div>
    </>
  );
};

export default TestResultView;
