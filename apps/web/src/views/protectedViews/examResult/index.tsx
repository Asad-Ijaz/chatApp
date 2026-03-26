"use client";
import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPFlagIcon,
  MLPLargeTimeIcon,
} from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useExamResult } from "../../../lib/hooks/useExams";
import AttemptedAndFlagQuestionsTab from "./attemptedAndFlagQuestionsTab";
import { useQueryParams } from "@repo/ui/lib/helperFunction";

const ExamResultView = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const { deleteParams } = useQueryParams();
  const [tabValue, setTabValue] = useState("1");
  const prevTabValueRef = useRef<string>(tabValue);
  const examTopicId = params?.topic as string;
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
  const queryParams = useMemo(() => {
    const attemptedQuestionsQueryParams = {
      attemptedLimit: 10,
      attemptedPage: page,
    };
    const flaggedQuestionsQueryParams = {
      flaggedLimit: 10,
      flaggedPage: page,
    };
    return tabValue === "1"
      ? attemptedQuestionsQueryParams
      : flaggedQuestionsQueryParams;
  }, [tabValue, page]);
  const { examResult, isLoading, isParamsLoading } = useExamResult(
    examTopicId,
    queryParams
  );

  const resultData = [
    {
      label: "Total Questions",
      value: examResult?.totalQuestions || 0,
      iconBgColor: "bg-primary",
      iconContent: <span className="font-semibold text-lg">?</span>,
    },
    {
      label: "Attempted Questions",
      value: examResult?.attemptedQuestionsCount || 0,
      iconBgColor: "bg-accent2",
      iconContent: <MLPCheckIcon />,
    },
    {
      label: "Correct Answers",
      value: examResult?.correctQuestions || 0,
      iconBgColor: "bg-accent3",
      iconContent: <MLPCheckIcon />,
    },
    {
      label: "Incorrect Answers",
      value: examResult?.incorrectQuestions || 0,
      iconBgColor: "bg-loss",
      iconContent: <MLPCloseIcon />,
    },

    {
      label: "Flagged Questions",
      value: examResult?.flaggedQuestionsCount || 0,
      iconBgColor: "bg-loss",
      iconContent: <MLPFlagIcon />,
    },
  ];
  // Convert stopwatch time to milliseconds for display
  const formatTime = (milliseconds: number): string => {
    const hours = Math.floor(milliseconds / 3600000);
    const minutes = Math.floor((milliseconds % 3600000) / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };
  const getElapsedMs = () => {
    return formatTime(examResult?.consumedTimeMs || 0);
  };
  console.log(examResult, "examResult");
  return (
    <>
      <div className="2xl:px-[50px] md:px-[30px] px-4 pt-5">
        <div className="rounded-[24px]   bg-card">
          <div className="  sm:p-[30px] p-4    flex flex-col sm:gap-5 gap-[10px]  ">
            <div className="flex items-center gap-[10px] ">
              <Typography variant="TMedium18" className="max-w-max w-full">
                Exam Result
              </Typography>

              <Typography
                variant="TRegular16"
                className="px-3 bg-primary text-black rounded-[16px] "
              >
                Pass mark = 65%
              </Typography>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex  flex-col md:col-span-2 col-span-3  gap-4 p-5 bg-background rounded-[12px] ">
                <div className="flex flex-col items-center gap-[10px] justify-center ">
                  {isLoading ? (
                    <Skeleton className="w-[60px] h-[60px] rounded-full" />
                  ) : (
                    <>
                      <div
                        className={`w-[60px] h-[60px] rounded-full   flex items-center justify-center ${examResult?.isPass ? "bg-accent3" : "bg-red-400"}`}
                      >
                        {examResult?.isPass ? (
                          <MLPCheckIcon color="#000" />
                        ) : (
                          <MLPCloseIcon color="#000" />
                        )}
                      </div>
                      <Typography
                        variant="TMedium16"
                        as="div"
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
                    {examResult?.isPass ? "Passed" : "Failed"}
                  </Typography>
                )}
              </div>
              <div className="flex  flex-col md:col-span-1 col-span-3  gap-4 p-5 bg-background rounded-[12px] ">
                <div className="flex flex-col items-center gap-[10px] justify-center ">
                  <MLPLargeTimeIcon />

                  <Typography
                    variant="TMedium16"
                    as="div"
                    className="text-darkGrey max-w-max w-full text-center"
                  >
                    Your Time
                    <div className="w-full h-[1px] bg-black/10 mt-4"></div>
                  </Typography>
                </div>
                <Typography variant="TMedium18" className="text-center">
                  {getElapsedMs()}
                </Typography>
              </div>
            </div>
            <div className="grid lg:grid-cols-5 grid-cols-2 sm:gap-5 gap-[10px] ">
              {resultData?.map((item, index) => (
                <div
                  key={index}
                  className="flex  flex-col justify-between  gap-4 p-5 bg-background rounded-[12px] "
                >
                  <div className="flex flex-col items-center gap-[10px] justify-center ">
                    <div
                      className={`w-6 h-6 rounded-full ${item?.iconBgColor} flex items-center justify-center`}
                    >
                      {item?.iconContent}
                    </div>
                    <Typography
                      variant="TMedium16"
                      className="text-darkGrey max-w-max w-full text-center"
                    >
                      {item?.label}
                    </Typography>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="w-full h-[1px] bg-black/10 mt-4"></div>
                    <Typography variant="TMedium18" className="text-center">
                      {item?.value}
                    </Typography>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <AttemptedAndFlagQuestionsTab
            data={examResult}
            isLoading={isParamsLoading}
            onChange={(value: string) => setTabValue(value)}
          />
        </div>
      </div>
    </>
  );
};

export default ExamResultView;
