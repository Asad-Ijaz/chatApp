"use client";
import { Typography } from "@/components/shared/typography";
import React, { useState, useEffect } from "react";
import TestPracticeSwiper from "./testPracticeSwiper";
import TestQuestionCard from "./testQuestionCard";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import HorizontalTimelineSwiper from "./swiper";
import { useRouter } from "nextjs-toploader/app";
import { useParams, useSearchParams } from "next/navigation";
import TestResultView from "../testResultView";
const TestPractice = ({
  testQuestionsArray,
  handleSubmitTestQuestionAnswer,
  handleEndSession,
  paper,
}: {
  testQuestionsArray: any;
  handleSubmitTestQuestionAnswer: (
    questionId: string,
    payload: any,
    buttonType: string,
    callback: (status: string, data?: any) => void
  ) => void;
  handleEndSession: (
    sessionId: string,
    callback: (status: string, data?: any) => void
  ) => void;
  paper: string;
}) => {
  const router = useRouter();
  const params = useParams();
  const sessionId = params?.topic as string;
  const topicSlug = useSearchParams().get("slug") as string;
  const topicName = useSearchParams().get("name") as string;
  const sessionStatus = useSearchParams().get("status") as string;

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | false>(false);
  const [endSessionProcessing, setEndSessionProcessing] =
    useState<boolean>(false);

  const [selectedAnswers, setSelectedAnswers] = useState<{
    [key: number]: string;
  }>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(
    testQuestionsArray?.length
  );
  const [submittedQuestions, setSubmittedQuestions] = useState(0);
  const [showResultView, setShowResultView] = useState(false);

  // Initialize selectedOption from userAnswer when question changes or on mount
  useEffect(() => {
    const currentQuestion = testQuestionsArray?.[currentQuestionIndex];
    const userAnswer =
      currentQuestion?.userAnswer || currentQuestion?.questionId?.userAnswer;
    // Only update if userAnswer exists and selectedOption doesn't match, or if userAnswer is cleared
    if (userAnswer && selectedOption !== userAnswer) {
      setSelectedOption(userAnswer);
    } else if (!userAnswer && selectedOption !== null) {
      // Clear selection when moving to a question without an answer
      setSelectedOption(null);
    }
  }, [currentQuestionIndex, testQuestionsArray]);

  const functionCallBack: Record<
    string,
    (payload?: any, buttonType?: string) => void
  > = {
    [CALLBACK_STATUS.LOADING]: (payload: any, buttonType?: string) => {
      if (payload === false || payload === null) {
        setProcessing(false);
      } else {
        setProcessing(payload || buttonType || false);
      }
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any, buttonType?: string) => {
      console.log(payload, "payload");

      // Only show success message and result view for answer submissions, not flagging
      if (buttonType === "flag") {
        // For flagging, just show a simple success message
        ToastController.success(
          payload?.message || "Question flagged successfully."
        );
      } else {
        // For answer submission
        ToastController.success(
          payload?.message || "Answer submitted successfully."
        );
        // Only show result view when submitting answer (not flagging) and session is completed
        if (payload?.data?.sessionCompleted) {
          setShowResultView(true);
        }
      }
      setProcessing(false);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.error(payload || "Submission failed.");
      setProcessing(false);
    },
  };
  const EndSessionfunctionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      if (payload === false || payload === null) {
        setEndSessionProcessing(false);
      } else {
        setEndSessionProcessing(payload || false);
      }
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");

      ToastController.success(
        payload?.message || "Session ended successfully."
      );
      setEndSessionProcessing(false);

      setShowResultView(true);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.error(payload || "Session ended failed.");
      setEndSessionProcessing(false);
    },
  };
  const onSubmitAnswer = (id: string, userAnswer: string | boolean) => {
    console.log(id, "@id");
    let apiPayload: any;
    if (userAnswer === true) {
      apiPayload = {
        questionId: id,
        isFlagged: true,
      };
    } else if (userAnswer === false) {
      apiPayload = {
        questionId: id,
        isFlagged: false,
      };
    } else {
      apiPayload = {
        questionId: id,
        userAnswer: userAnswer as string,
      };
    }

    // Store questionId in closure for use in callback
    const questionId = id;

    const buttonType =
      typeof userAnswer === "boolean" ? "flag" : (userAnswer as string);
    handleSubmitTestQuestionAnswer(
      id,
      apiPayload,
      buttonType,
      (status: string, data?: any, btnType?: string) => {
        const callback =
          functionCallBack[status as keyof typeof functionCallBack] ||
          (() => {});
        if (callback) {
          // Pass both data and buttonType to callback
          callback(data, btnType || buttonType);
        }
      }
    );
  };
  const onEndSession = (sessionId: string) => {
    handleEndSession(sessionId, (status: string, data?: any) => {
      const callback =
        EndSessionfunctionCallBack[
          status as keyof typeof EndSessionfunctionCallBack
        ] || (() => {});
      if (callback) {
        callback(data);
      }
    });
  };
  const onAnswerSelect = (questionId: number, answerId: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: answerId }));
  };

  const onNextQuestion = () => {
    setCurrentQuestionIndex(currentQuestionIndex + 1);
  };

  // Show result view if session is completed
  if (showResultView) {
    return <TestResultView />;
  }

  return (
    <div className=" mt-5 2xl:px-[50px] md:px-[30px] px-4 w-full">
      <div className="max-w-[1680px] w-full mx-auto hidden items-stretch h-full min-h-[558px]  relative  sm:flex     ">
        <div className="rounded-tl-[24px] rounded-bl-[24px] border-y-2 border-l-2 border-primary w-[50px] sm:w-[94px] flex items-center justify-center py-[30px]">
          <TestPracticeSwiper
            testQuestionsArray={testQuestionsArray}
            currentQuestionIndex={currentQuestionIndex}
            onQuestionIndexChange={setCurrentQuestionIndex}
          />
        </div>
        <div className="flex-1 bg-card p-[30px]   rounded-tr-[24px] rounded-br-[24px] w-full ">
          <TestQuestionCard
            resultOnClickHandler={() => {}}
            testData={testQuestionsArray}
            selectedAnswers={selectedAnswers}
            onAnswerSelect={onAnswerSelect}
            onSubmitAnswer={onSubmitAnswer}
            selectedOption={selectedOption}
            setSelectedOption={setSelectedOption}
            onNextQuestion={onNextQuestion}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            submittedQuestions={submittedQuestions}
            processing={processing}
            endSessionProcessing={endSessionProcessing}
            onEndSession={onEndSession}
            paper={paper}
          />
        </div>
      </div>
      {/* show for mobile view */}
      <div className="max-w-[1680px] w-full flex-col mx-auto sm:hidden flex items-stretch h-full min-h-[558px]           ">
        <div className="rounded-tl-[24px] h-[70px] rounded-tr-[24px] border-x-2 border-t-2 border-r-2 border-primary w-full   flex items-center justify-center py-[30px]">
          <HorizontalTimelineSwiper
            testQuestionsArray={testQuestionsArray}
            currentQuestionIndex={currentQuestionIndex}
            onQuestionIndexChange={setCurrentQuestionIndex}
          />
        </div>
        <div className="  bg-card  px-4 sm:px-[30px] py-[30px] rounded-bl-[24px] rounded-br-[24px] w-full ">
          <TestQuestionCard
            resultOnClickHandler={() => {}}
            testData={testQuestionsArray}
            selectedAnswers={selectedAnswers}
            onAnswerSelect={onAnswerSelect}
            onSubmitAnswer={onSubmitAnswer}
            selectedOption={selectedOption}
            setSelectedOption={setSelectedOption}
            onNextQuestion={onNextQuestion}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            submittedQuestions={submittedQuestions}
            processing={processing}
            endSessionProcessing={endSessionProcessing}
            onEndSession={onEndSession}
            paper={paper}
          />
        </div>
      </div>
    </div>
  );
};

export default TestPractice;
