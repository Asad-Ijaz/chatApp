"use client";
import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPFlagIcon,
} from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import React, { useMemo } from "react";
import TumourResultQuestionsTab from "./tumourResultQuestionsTab";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TumourResultViewProps {
  questions: any[];
  microReport: {
    correctAnswers: number;
    incorrectAnswers: number;
    flagged: number;
  };
  isLoading?: boolean;
  onBack?: () => void;
}
const TumourResultView: React.FC<TumourResultViewProps> = ({
  questions,
  microReport,
  isLoading = false,
  onBack,
}) => {

  
  const resultData = useMemo(() => {
    const totalQuestions = questions?.length || 0;
    const attemptedQuestions =
      questions?.filter((q) => q.isAttempted === true).length || 0;
    const correctQuestions = microReport?.correctAnswers || 0;
    const incorrectQuestions = microReport?.incorrectAnswers || 0;
    const flaggedQuestions = microReport?.flagged || 0;

    return [
      {
        label: "Total Questions",
        value: totalQuestions,
        iconBgColor: "bg-primary",
        iconContent: <span className="font-semibold text-lg">?</span>,
      },
      {
        label: "Attempted Questions",
        value: attemptedQuestions,
        iconBgColor: "bg-accent2",
        iconContent: <MLPCheckIcon />,
      },
      {
        label: "Correct Answers",
        value: correctQuestions,
        iconBgColor: "bg-accent3",
        iconContent: <MLPCheckIcon />,
      },
      {
        label: "Incorrect Answers",
        value: incorrectQuestions,
        iconBgColor: "bg-loss",
        iconContent: <MLPCloseIcon />,
      },
      {
        label: "Flagged Questions",
        value: flaggedQuestions,
        iconBgColor: "bg-loss",
        iconContent: <MLPFlagIcon />,
      },
    ];
  }, [questions, microReport]);

  // Calculate pass/fail based on attempted questions
  const attemptedCount =
    questions?.filter((q) => q.isAttempted === true).length || 0;
  const correctCount = microReport?.correctAnswers || 0;
  const accuracy =
    attemptedCount > 0 ? (correctCount / attemptedCount) * 100 : 0;
  const isPass = accuracy >= 60;

  return (
    <div className="w-full overflow-x-auto">
      <div className="rounded-[24px] bg-card w-full min-w-0">
        <div className="sm:p-[30px] p-4 flex flex-col sm:gap-5 gap-4 w-full min-w-0">
          <div className="flex items-center gap-[10px]">
            {onBack && (
              <Button
                onClick={onBack}
                variant="outline"
                size="icon"
                className="!h-9 !w-9 !min-w-0 border-dashed border-[#616161] hover:bg-primary/10 hover:border-primary transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4 text-black" />
              </Button>
            )}
            <Typography variant="TSemibold20" className="max-w-max w-full">
              Practice Result
            </Typography>
          </div>

          <div className="grid lg:grid-cols-5 grid-cols-2 sm:gap-5 gap-[10px]">
            {resultData?.map((item, index) => (
              <div
                key={index}
                className="flex flex-col gap-4 p-5 bg-background rounded-[12px]"
              >
                <div className="flex flex-col items-center gap-[10px] justify-center">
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

          <TumourResultQuestionsTab
            questions={questions}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default TumourResultView;
