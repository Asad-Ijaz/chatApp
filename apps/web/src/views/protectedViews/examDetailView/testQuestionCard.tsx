import { Typography } from "@/components/shared/typography";
import React, { useRef, useEffect, useState } from "react";
import QuestionCard from "../../../components/shared/questionCard";
import { Button } from "@/components/ui/button";
import {
  MLPArrowRightIcon,
  MLPCheckIcon,
  MLPDotsIcon,
  MLPFullFlagIcon,
} from "@/components/shared/icons";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu";
import { Oval } from "react-loader-spinner";
import TimeTracker, { TimeTrackerRef } from "./timer";
import HighlightableText, {
  HighlightRange,
} from "../../../components/shared/highlightableText";
import ImageWithModal from "@/components/shared/imageWithModal";
import { useAuth } from "../../../lib/hooks/authHook";
import {
  isValidImageUrl,
  normalizeQuillHtml,
} from "@repo/ui/lib/helperFunction";
import { Highlighter, SelectionProvider } from "react-selection-highlighter";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";

// Helper function to format milliseconds to HH:MM:SS
const formatTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

interface TestQuestionCardProps {
  testData: any;
  selectedAnswers: { [key: number]: string };
  onAnswerSelect: (questionId: number, answerId: string) => void;
  onSubmitAnswer?: (id: string, userAnswer: string | boolean) => void;
  selectedOption: string | null;
  setSelectedOption: (key: string) => void;
  onNextQuestion: (sessionId: string, sessionCompleted: boolean) => void;
  onPreviousQuestion:(sessionId: string, sessionCompleted: boolean) => void;
  resultOnClickHandler: () => void;
  currentQuestionIndex: number;
  totalQuestions: number;
  submittedQuestions: number;
  processing: string | false;
  endSessionProcessing: boolean;
  leaveSessionProcessing?: boolean;
  onEndSession: (sessionId: string, data: any) => void;
  onLeaveSession?: (sessionId: string, data: any) => void;
  totalTime?: number; // Total time in milliseconds
  timeInfo: any;
  onTimerReady?: (getConsumedTime: () => number) => void; // Callback to expose timer's getConsumedTime method
  paper: string;
}

const TestQuestionCard = ({
  timeInfo,
  onEndSession,
  onLeaveSession,
  endSessionProcessing,
  leaveSessionProcessing,
  selectedOption,
  setSelectedOption,
  resultOnClickHandler,
  testData,
  selectedAnswers,
  onAnswerSelect,
  onSubmitAnswer,
  onNextQuestion,
  onPreviousQuestion,
  currentQuestionIndex,
  totalQuestions,
  submittedQuestions,
  processing,
  totalTime = 10000,
  onTimerReady,
  paper,
}: TestQuestionCardProps) => {
  console.log(testData, "testdata");
  const { flashcardFlaggedQuestions } = useAuth();
  const timerRef = useRef<TimeTrackerRef>(null);
  const hasSessionEndedRef = useRef(false);

  // State for highlighting and crossing out
  const [highlights, setHighlights] = useState<HighlightRange[]>([]);
  const [crossedOutOptions, setCrossedOutOptions] = useState<Set<string>>(
    new Set(),
  );
  // State for not relevant options
  const [notRelevantOptions, setNotRelevantOptions] = useState<Set<string>>(
    new Set(),
  );
  // State for confirmation modal when changing submitted answer
  // State for confirmation modal
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: "changeAnswer" | "endSession" | "leaveSession" | null;
  }>({ isOpen: false, type: null });
  const [pendingAnswerKey, setPendingAnswerKey] = useState<string | null>(null);

  // Expose timer's getConsumedTime method to parent component
  // Use ref to track if we've already exposed the timer to prevent infinite loops
  const timerExposedRef = useRef(false);

  useEffect(() => {
    if (!onTimerReady || timerExposedRef.current) return;

    // Create a stable function that gets the consumed time
    const getConsumedTimeWrapper = () => {
      return timerRef.current?.getConsumedTime() || 0;
    };

    // Check if timer is ready immediately
    if (timerRef.current) {
      timerExposedRef.current = true;
      onTimerReady(getConsumedTimeWrapper);
      return;
    }

    // If not ready, check periodically until it becomes available
    const checkTimer = setInterval(() => {
      if (timerRef.current && !timerExposedRef.current) {
        timerExposedRef.current = true;
        onTimerReady(getConsumedTimeWrapper);
        clearInterval(checkTimer);
      }
    }, 100);

    return () => clearInterval(checkTimer);
  }, [onTimerReady]);

  // Reset the exposed flag when question changes so we can expose the timer again
  useEffect(() => {
    timerExposedRef.current = false;
    // Reset highlights and crossed-out options when question changes
    setHighlights([]);
    setCrossedOutOptions(new Set());
    setNotRelevantOptions(new Set());
    // setModalState({ isOpen: false, type: null });
    // setShowChangeAnswerModal(false);
    setPendingAnswerKey(null);
  }, [currentQuestionIndex]);

  // Close end session modal when processing is complete
  useEffect(() => {
    if (modalState.type === "endSession" && modalState.isOpen && !endSessionProcessing && hasSessionEndedRef.current) {
      setModalState({ isOpen: false, type: null });
      hasSessionEndedRef.current = false; // Reset for future sessions if component stays mounted
    }
  }, [endSessionProcessing, modalState.isOpen, modalState.type]);

  const currentItem = testData?.[currentQuestionIndex];
  const userAnswer =
    currentItem?.userAnswer || currentItem?.questionId?.userAnswer;
  const isCorrect = currentItem?.isCorrect;
  const correctAnswerKey = currentItem?.questionId?.correctAnswer;

  // Check if current question is flagged based on flashcardFlaggedQuestions array
  const questionId = currentItem?._id;
  const isQuestionFlaggedInArray =
    questionId &&
    flashcardFlaggedQuestions &&
    Array.isArray(flashcardFlaggedQuestions)
      ? flashcardFlaggedQuestions.includes(questionId)
      : false;

  // Show flag as checked if question is in array OR if currentItem.isFlagged is true
  const isQuestionFlagged =
    isQuestionFlaggedInArray || currentItem?.isFlagged || false;

  // Check if current question is attempted
  const isCurrentFlagged = currentItem?.isFlagged === true;
  const isCurrentUnattempted =
    !isCurrentFlagged &&
    (currentItem?.isCorrect === undefined ||
      (currentItem?.isCorrect === false &&
        currentItem?.isFlagged === false &&
        !userAnswer));
  const isCurrentAttempted = !isCurrentUnattempted;
  // Clear not relevant options when answer is submitted
  useEffect(() => {
    if (userAnswer) {
      setNotRelevantOptions(new Set());
    }
  }, [userAnswer]);

  // Handler for confirming answer change
  const handleConfirmChangeAnswer = () => {
    if (pendingAnswerKey) {
      setSelectedOption(pendingAnswerKey);
      setModalState({ isOpen: false, type: null });
      setPendingAnswerKey(null);
    }
  };

  const handleConfirmEndSession = () => {
    if (hasSessionEndedRef.current) return;
    hasSessionEndedRef.current = true;
    // Get consumed time from timer and stop it
    const finalConsumedTime = timerRef.current?.getConsumedTime() || 0;
    timerRef.current?.stopTimer();

    // Pass consumed time in milliseconds to onEndSession
    onEndSession(currentItem?.sessionId || "", {
      consumedTimeMs: finalConsumedTime,
    });
  };

  const handleConfirmLeaveSession = () => {
    if (hasSessionEndedRef.current) return;
    hasSessionEndedRef.current = true;
    // Get consumed time from timer and stop it
    const finalConsumedTime = timerRef.current?.getConsumedTime() || 0;
    timerRef.current?.stopTimer();

    // Pass consumed time in milliseconds to onLeaveSession
    if (onLeaveSession) {
      onLeaveSession(currentItem?.sessionId || "", {
        consumedTimeMs: finalConsumedTime,
      });
    }
  };

  const rawHtml = currentItem?.questionId?.questionText || "";
  const cleanHtml = rawHtml.replace(/&nbsp;/g, " ");
    
  return (
    <div className="h-full flex flex-col w-full justify-between">
      <div className="flex flex-col gap-5 w-full">
        <div className="flex lg:flex-row flex-col justify-between gap-5 lg:items-center">
          <Typography
            variant="TSemibold14"
            className=" !font-arial text-darkGrey "
          >
            {`  ${currentItem?.questionId?.uniqueId}`}
          </Typography>
          <div className="flex flex-row flex-wrap   justify-end  items-end lg:items-center gap-2 lg:order-2 order-1">
            <div className="flex-row  flex   gap-2 self-end  w-auto">
              {currentItem?.questionId?.isMiscellaneous && (
                <div className="!bg-primary/50 border border-primary   w-full sm:w-auto    h-[38px] rounded-[20px] px-4 justify-center flex items-center gap-[8px]">
                  <Typography
                    variant="TMedium18"
                    className="pt-[2px] !font-acorn flex-1 text-black text-center"
                  >
                    Miscellaneous
                  </Typography>
                </div>
              )}
              <div className="!bg-[#FEB5DF] border border-primay w-auto    h-[38px] rounded-[20px] px-4 justify-center flex items-center gap-[8px]">
                <Typography
                  variant="TMedium18"
                  className="pt-[2px] !font-acorn flex-1 text-black text-center"
                >
                  {currentItem?.questionId?.topic?.name}
                </Typography>
              </div>
              <div className="!bg-[#B7CBEA] border border-[#B7CBEA]/50    h-[38px] rounded-[20px] px-4 justify-center flex items-center gap-[8px]">
                <Typography
                  variant="TMedium18"
                  className="pt-[2px] !font-acorn flex-1 text-black text-center"
                >
                  {paper}
                </Typography>
              </div>
            </div>
           
            <TimeTracker
              ref={timerRef}
              totalTime={timeInfo?.totalTimeMs || 0}
              initialConsumedTime={timeInfo?.consumedTimeMs || 0}
              onTimeUp={() => {
                if (hasSessionEndedRef.current) return;
                hasSessionEndedRef.current = true;
                const finalConsumedTime =
                  timerRef.current?.getConsumedTime() || 0;
                timerRef.current?.stopTimer();
                onEndSession(currentItem?.sessionId || "", {
                  consumedTimeMs: finalConsumedTime,
                });
              }}
            />
          </div>
        </div>
        <div className="flex lg:flex-row flex-col lg:items-center justify-between gap-5">
          <Typography
            variant="TSemibold14"
            className="text-darkGrey !font-arial flex-1  lg:order-1 order-2  "
          >
            Choose the correct answer from the choices given below:
          </Typography>
          <div className="flex items-center self-end gap-3 lg:order-2 order-1">
          <Button
            size="icon"
            onClick={() =>
              onSubmitAnswer &&
              onSubmitAnswer(currentItem?._id, !isQuestionFlagged)
            }
            className="!bg-loss  relative !min-w-0 flex items-center justify-center"
          
          >
            {processing === "flag" ? (
              <Oval
                visible={true}
                height="20"
                width="20"
                color="#fff"
                ariaLabel="oval-loading"
              />
            ) : (
              <MLPFullFlagIcon />
            )}
            {isQuestionFlagged && (
              <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-0.5">
                <MLPCheckIcon color="white" />
              </div>
            )}
          </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  className="!bg-background !min-w-10 !h-10 flex items-center justify-center border border-border"
                >
                  <MLPDotsIcon color="#000" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-full min-w-[200px] rounded-[12px]"
              >
                <DropdownMenuItem
                   onClick={() => {
                    setModalState({ isOpen: true, type: "endSession" });
                  }}
                  className="flex items-center gap-2 cursor-pointer py-2"
                >
                  <span className="pt-[2px]">End Practice & See Results</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                   onClick={() => {
                    setModalState({ isOpen: true, type: "leaveSession" });
                  }}
                  className="flex items-center gap-2 cursor-pointer py-2 border-t border-border"
                >
                  <span className="pt-[2px]">Leave Practice for now</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          {currentItem && (
            <div key={currentItem?._id || currentQuestionIndex}>
              <div className="mb-5 flex-1 w-full max-w-full min-w-0">
                <SelectionProvider>
                  <Highlighter
                    htmlString={cleanHtml}
                    className="!font-arial w-full max-w-full min-w-0 whitespace-normal break-normal text-[16px] font-medium leading-normal"
                  />
                </SelectionProvider>
              </div>
              {(() => {
                // Filter valid images first
                const validImages =
                  currentItem?.questionId?.mediaForQuestion?.filter(
                    (item: any) => {
                      if (item?.type === "image" && item?.url) {
                        return isValidImageUrl(item.url);
                      }
                      return false;
                    },
                  );

                // Only render grid if there are valid images
                if (validImages && validImages.length > 0) {
                  return (
                    <div className="grid mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                      {validImages.map((item: any, index: number) => {
                        const imageUrl = item.url.trim();
                        const isExternalUrl =
                          imageUrl.startsWith("http://") ||
                          imageUrl.startsWith("https://");

                        const stableKey =
                          item?._id ||
                          `${imageUrl}-${index}` ||
                          `media-${index}`;

                        return (
                          <div
                            key={stableKey}
                            className="max-w-[240px] mb-5 rounded-[8px] overflow-hidden w-full"
                          >
                            <ImageWithModal
                              src={imageUrl}
                              alt={item?.title || "Question image"}
                              width={240}
                              height={240}
                              className="object-cover w-full h-full"
                              isExternalUrl={isExternalUrl}
                              onError={(e) => {
                                console.error(
                                  "Image failed to load:",
                                  imageUrl,
                                );
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  );
                }
                return null;
              })()}
              <div className="flex flex-row gap-5 w-full">
                <div className="w-full">
                  <div className="flex flex-col w-full gap-5">
                    {currentItem?.questionId?.optionsForAnswer?.map(
                      (option: any) => {
                        console.log(userAnswer, "userAnswer");

                        const handleToggleNotRelevant = (key: string) => {
                          setNotRelevantOptions((prev) => {
                            const newSet = new Set(prev);
                            if (newSet.has(key)) {
                              newSet.delete(key);
                            } else {
                              newSet.add(key);
                            }
                            return newSet;
                          });
                        };

                        const handleOptionSelect = (key: string) => {
                          // If answer is already submitted and user is trying to change it
                          if (userAnswer) {
                            setPendingAnswerKey(key);
                            setModalState({ isOpen: true, type: "changeAnswer" });
                          } else {
                            // Normal selection when no answer is submitted or selecting the same option
                            setSelectedOption(key);
                          }
                        };

                        return (
                          <QuestionCard
                            key={option.key}
                            options={option}
                            selectedOption={selectedOption}
                            setSelectedOption={handleOptionSelect}
                            disabled={false}
                            // disabled={!!userAnswer || currentItem?.isFlagged}
                            userAnswer={userAnswer}
                            isCorrect={isCorrect}
                            correctAnswerKey={correctAnswerKey}
                            isTestMode={true}
                            isNotRelevant={notRelevantOptions.has(option.key)}
                            onToggleNotRelevant={handleToggleNotRelevant}
                          />
                        );
                      },
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-[30px] mt-5  ">
        <Typography variant="TMedium14" className="text-[#616161] text-center">
          Question {currentQuestionIndex + 1} of {totalQuestions} ({" "}
          {totalQuestions - (currentQuestionIndex + 1)} questions left)
        </Typography>
        <div className="flex w-full flex-row   gap-[10px] sm:gap-5 items-center justify-between">
          
           <Button
                onClick={() => {
                 
                   onPreviousQuestion(
                      currentItem?.sessionId || "",
                      currentItem?.sessionCompleted || false,
                    );
                  
                }}
                disabled={currentQuestionIndex === 0}
               
                className="!min-w-12 lg:!min-w-[183px] sm:px-7 !px-4   flex items-center justify-center"
              >
                 <MLPArrowRightIcon color="#fff" className="w-4 h-4 -rotate-[180deg]" />
                <span className="pt-[2px] lg:block hidden">Previous Question</span>
                
              </Button>
          <div className=" flex  lg:grid grid-cols-2 max-w-max w-full justify-center lg:justify-end sm:flex flex-row sm:order-2 order-1 items-center gap-[10px]">
            <Button
              loading={
                typeof processing === "string" &&
                processing === selectedOption &&
                processing !== "flag"
              }
              onClick={() =>
                onSubmitAnswer &&
                onSubmitAnswer(
                  currentItem?._id || currentItem?.question?._id,
                  selectedOption || "",
                )
              }
              className="bg-[#FEB5DF]   lg:!min-w-[173px] text-black sm:px-7 !px-4  "
              disabled={
                !selectedOption || (userAnswer && selectedOption === userAnswer)
              }
            >
              <span className="pt-[2px]">Submit Answer</span>
            </Button>
            {userAnswer || isCurrentFlagged ? (
              <Button
                onClick={() => {
                  if (isCurrentAttempted) {
                    onNextQuestion(
                      currentItem?.sessionId || "",
                      currentItem?.sessionCompleted || false,
                    );
                  }
                }}
                disabled={
                  currentQuestionIndex === totalQuestions - 1 ||
                  !isCurrentAttempted
                }
                className="!min-w-12 lg:!min-w-[183px] sm:px-7 !px-4   flex items-center justify-center"
              >
                <span className="pt-[2px] lg:block hidden">Next Question</span>
                <MLPArrowRightIcon color="#fff" className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={() => {
                  onNextQuestion(
                    currentItem?.sessionId || "",
                    currentItem?.sessionCompleted || false,
                  );
                }}
                disabled={currentQuestionIndex === totalQuestions - 1}
                className="sm:!min-w-[183px] sm:px-7 !px-4   flex items-center justify-center"
              >
                <span className="pt-[2px]">Skip</span>
              </Button>
            )}
          </div>
          
        </div>
         
      </div>
      {/* Confirmation Modal for Ending Session */}
      <ConfirmationModal
        isOpen={modalState.isOpen && modalState.type === "endSession"}
        onClose={() => setModalState({ isOpen: false, type: null })}
        title="End Practice?"
        text="Are you sure you want to end this practice session and see your results?"
        buttonText="End Practice"
        onDelete={handleConfirmEndSession}
        loading={endSessionProcessing}
      >
        <div className="flex justify-center items-center gap-2 mt-4">
          <Typography variant="TMedium16" className="text-gray-600">
            Time consumed:{" "}
            <span className="font-semibold text-gray-900">
              {formatTime(timerRef.current?.getConsumedTime() || 0)}
            </span>
          </Typography>
        </div>
      </ConfirmationModal>

      {/* Confirmation Modal for Leaving Session */}
      <ConfirmationModal
        isOpen={modalState.isOpen && modalState.type === "leaveSession"}
        onClose={() => setModalState({ isOpen: false, type: null })}
        title="Leave Practice?"
        text="Are you sure you want to leave this practice session? Your progress will be saved."
        buttonText="Leave for now"
        onDelete={handleConfirmLeaveSession}
        loading={leaveSessionProcessing || false}
      >
        <div className="flex justify-center items-center gap-2 mt-4">
          <Typography variant="TMedium16" className="text-gray-600">
            Time consumed:{" "}
            <span className="font-semibold text-gray-900">
              {formatTime(timerRef.current?.getConsumedTime() || 0)}
            </span>
          </Typography>
        </div>
      </ConfirmationModal>

      {/* Confirmation Modal for Changing Submitted Answer */}
      <ConfirmationModal
        isOpen={modalState.isOpen && modalState.type === "changeAnswer"}
        onClose={() => {
          setModalState({ isOpen: false, type: null });
          setPendingAnswerKey(null);
        }}
        title="Change option?"
        text="You have already submitted an Answer for this question. Are you sure you want to change your selection?"
        buttonText="Change option"
        onDelete={handleConfirmChangeAnswer}
        loading={false}
      />
    </div>
  );
};

export default TestQuestionCard;
