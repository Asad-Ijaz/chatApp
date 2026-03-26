"use client";
import { Typography } from "@/components/shared/typography";
import React, { useState, useEffect, useRef, useCallback } from "react";
import TestPracticeSwiper from "./testPracticeSwiper";
import TestQuestionCard from "./testQuestionCard";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import HorizontalTimelineSwiper from "./swiper";
import { useRouter } from "nextjs-toploader/app";
import { useParams, useSearchParams } from "next/navigation";
import { usePageLeave } from "../../../lib/hooks/usePageLeave";
import WarningModel from "./warningModel";
import ExamResultView from "../examResult";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
const TestPractice = ({
  testQuestionsArray,
  handleSubmitTestQuestionAnswer,
  handleEndSession,
  handleTerminateSession,
  timeInfo,
  paper,
}: {
  testQuestionsArray: any;
  handleSubmitTestQuestionAnswer: (
    questionId: string,
    payload: any,
    buttonType: string,
    callback: (status: string, data?: any) => void,
  ) => void;
  handleEndSession: (
    sessionId: string,
    data: any,
    callback: (status: string, data?: any) => void,
  ) => void;
  handleTerminateSession: (
    sessionId: string,
    data: any,
    callback: (status: string, data?: any) => void,
  ) => void;
  timeInfo: any;
  paper: string;
}) => {
  const router = useRouter();
  const params = useParams();
  const sessionId = params?.topic as string;
  const topicName = useSearchParams().get("name") as string;
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | false>(false);
  const [terminateSessionProcessing, setTerminateSessionProcessing] =
    useState<boolean>(false);
  const [endSessionProcessing, setEndSessionProcessing] =
    useState<boolean>(false);

  const [selectedAnswers, setSelectedAnswers] = useState<{
    [key: number]: string;
  }>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(
    testQuestionsArray?.length,
  );
  const [submittedQuestions, setSubmittedQuestions] = useState(0);
  const [isSessionEnded, setIsSessionEnded] = useState(false); // Track if session is ended
  const [shouldNavigateToResult, setShouldNavigateToResult] = useState(false); // Track if we should navigate to result page
  const [shouldShowResultView, setShouldShowResultView] = useState(false); // Track if we should show result view
  const [shouldNavigateToExams, setShouldNavigateToExams] = useState(false); // Track if we should navigate to /exams
  const [
    shouldNavigateToResultOnCompletion,
    setShouldNavigateToResultOnCompletion,
  ] = useState(false); // Track if we should navigate to result page when session completes
  const getConsumedTimeRef = useRef<(() => number) | null>(null); // Store function to get consumed time using ref to avoid re-render loops

  // Memoize the callback to prevent infinite loops
  const handleTimerReady = useCallback((getConsumedTime: () => number) => {
    // Only update if the function is different
    if (getConsumedTimeRef.current !== getConsumedTime) {
      getConsumedTimeRef.current = getConsumedTime;
    }
  }, []);

  // Use page leave hook to prevent navigation if session is active
  // Session is active if: not ended AND there are questions
  const isSessionActive = !isSessionEnded && testQuestionsArray?.length > 0;

  const {
    showWarningModal,
    handleConfirmLeave,
    handleCancelLeave,
    consumedTimeMs,
  } = usePageLeave({
    isSessionActive: isSessionActive,
    message:
      "You have an active exam session. Please end the session before leaving. Are you sure you want to leave?",
    getConsumedTime: getConsumedTimeRef.current || undefined, // Pass function to get consumed time
  });

  // Handle showing result view after session ends
  useEffect(() => {
    if (isSessionEnded && shouldNavigateToResult) {
      // Show result view instead of navigating - hook's useEffect has already cleared the blocks
      setShouldShowResultView(true);
      setShouldNavigateToResult(false);
    }
  }, [isSessionEnded, shouldNavigateToResult]);

  // Handle navigation to /exams after session ends (Leave for now)
  useEffect(() => {
    if (isSessionEnded && shouldNavigateToExams) {
      // Navigate to /exams - hook's useEffect has already cleared the blocks
      router.push("/exams");
      setShouldNavigateToExams(false);
    }
  }, [isSessionEnded, shouldNavigateToExams, router]);

  // Handle navigation to result page when session completes (from answer submission)
  useEffect(() => {
    if (isSessionEnded && shouldNavigateToResultOnCompletion) {
      // Navigate to result page - hook's useEffect has already cleared the blocks
      router.push(`/exams/${sessionId}/examResult?name=${topicName}`);
      setShouldNavigateToResultOnCompletion(false);
    }
  }, [
    isSessionEnded,
    shouldNavigateToResultOnCompletion,
    sessionId,
    topicName,
    router,
  ]);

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
          payload?.message || "Question flagged successfully.",
        );
      } else {
        // For answer submission
        ToastController.success(
          payload?.message || "Answer submitted successfully.",
        );
        // Only show result view when submitting answer (not flagging) and session is completed
        if (payload?.data?.sessionCompleted) {
          // Mark session as ended to disable usePageLeave hook
          setIsSessionEnded(true);
          // Trigger navigation via useEffect - hook will allow navigation since isSessionActive is now false
          setShouldNavigateToResultOnCompletion(true);
        }
      }
      setProcessing(false);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.error(payload || "Answer submission failed.");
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
        payload?.message || "Session ended successfully.",
      );
      setEndSessionProcessing(false);

      // Mark session as ended only after successful API call - this allows navigation
      setIsSessionEnded(true);
      setShouldNavigateToExams(true); // Navigate to /exams (Leave for now)
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.error(payload || "Session ended failed.");
      setEndSessionProcessing(false);
      // Don't mark session as ended on error - keep blocking navigation
    },
  };
  const TerminateSessionfunctionCallBack: Record<
    string,
    (payload?: any) => void
  > = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      if (payload === false || payload === null) {
        setTerminateSessionProcessing(false);
      } else {
        setTerminateSessionProcessing(payload || false);
      }
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");

      ToastController.success(
        payload?.message || "Session terminated successfully.",
      );
      setTerminateSessionProcessing(false);

      // Mark session as ended only after successful API call - this allows navigation
      setIsSessionEnded(true);
      setShouldNavigateToResult(true); // Trigger navigation via useEffect
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.error(payload || "Session terminated failed.");
      setTerminateSessionProcessing(false);
      // Don't mark session as ended on error - keep blocking navigation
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
      },
    );
  };
  const onEndSession = (sessionId: string, data: any) => {
    // data already contains consumedTime from the button click
    console.log(sessionId, data, "dataTime");

    // Don't mark session as ended yet - wait for successful API response
    // Navigation will remain blocked until API call succeeds
    handleEndSession(sessionId, data, (status: string, data?: any) => {
      const callback =
        EndSessionfunctionCallBack[
          status as keyof typeof EndSessionfunctionCallBack
        ] || (() => {});
      if (callback) {
        callback(data);
      }
    });
  };
  const onTerminateSession = (sessionId: string, data: any) => {
    // data already contains consumedTime from the button click
    console.log(sessionId, data, "dataTime");

    // Don't mark session as ended yet - wait for successful API response
    // Navigation will remain blocked until API call succeeds
    handleTerminateSession(sessionId, data, (status: string, data?: any) => {
      const callback =
        TerminateSessionfunctionCallBack[
          status as keyof typeof TerminateSessionfunctionCallBack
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
  const onPreviousQuestion = () => {
    setCurrentQuestionIndex(currentQuestionIndex - 1);
  };

  // Show result view if condition is met
  if (shouldShowResultView) {
    return <ExamResultView />;
  }

  return (
    <div className=" 2xl:px-[50px] sm:px-[30px] px-4 py-5 w-full">
      <div></div>
      {/* show for desktop tablet view */}
      <div className="max-w-[1680px] w-full mx-auto sm:!flex !hidden items-stretch h-full min-h-[558px]           ">
        <div className="rounded-tl-[24px] rounded-bl-[24px] border-y-2 border-l-2 border-primary w-[50px]  sm:w-[70px] md:w-[94px] flex items-center justify-center py-5 md:py-[30px]">
          <TestPracticeSwiper
            testQuestionsArray={testQuestionsArray}
            currentQuestionIndex={currentQuestionIndex}
            onQuestionIndexChange={setCurrentQuestionIndex}
          />
        </div>
        <div className="flex-1 bg-card p-5 md:p-[30px]   rounded-tr-[24px] rounded-br-[24px] w-full ">
          <TestQuestionCard
            resultOnClickHandler={() => {}}
            testData={testQuestionsArray}
            selectedAnswers={selectedAnswers}
            onAnswerSelect={onAnswerSelect}
            onSubmitAnswer={onSubmitAnswer}
            selectedOption={selectedOption}
            setSelectedOption={setSelectedOption}
            onNextQuestion={onNextQuestion}
            onPreviousQuestion={onPreviousQuestion}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            submittedQuestions={submittedQuestions}
            processing={processing}
            leaveSessionProcessing={endSessionProcessing}
            endSessionProcessing={terminateSessionProcessing}
            onLeaveSession={onEndSession}
            onEndSession={onTerminateSession}
            timeInfo={timeInfo}
            onTimerReady={handleTimerReady}
            paper={paper}
          />
        </div>
      </div>
      {/* show for mobile view */}
      <div className="  max-w-[1680px] w-full flex-col mx-auto    sm:!hidden !flex items-stretch h-full min-h-[558px]           ">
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
            onPreviousQuestion={onPreviousQuestion}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            submittedQuestions={submittedQuestions}
            processing={processing}
            leaveSessionProcessing={endSessionProcessing}
            endSessionProcessing={terminateSessionProcessing}
            onLeaveSession={onEndSession}
            onEndSession={onTerminateSession}
            timeInfo={timeInfo}
            onTimerReady={handleTimerReady}
            paper={paper}
          />
        </div>
      </div>

      {/* Warning Modal */}
      <WarningModel
        open={showWarningModal}
        onClose={handleCancelLeave}
        onConfirm={handleConfirmLeave}
        sessionId={sessionId}
        onSubmitLeave={onEndSession}
        onSubmitEndExam={onTerminateSession}
        title=""
        message="You have an active exam session. Please end the session before leaving."
        consumedTimeMs={consumedTimeMs}
        processing={endSessionProcessing}
        terminateSessionProcessing={terminateSessionProcessing}
      />
    </div>
  );
};

export default TestPractice;
