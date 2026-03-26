import { Typography } from "@/components/shared/typography";
import React, { useState, useEffect } from "react";
import QuestionCard from "../../../components/shared/questionCard";
import { Button } from "@/components/ui/button";
import {
  MLPArrowRightIcon,
  MLPCheckIcon,
  MLPFullFlagIcon,
} from "@/components/shared/icons";
import { Oval } from "react-loader-spinner";
import HighlightableText, {
  HighlightRange,
} from "../../../components/shared/highlightableText";
import ImageWithModal from "@/components/shared/imageWithModal";
import { useAuth } from "../../../lib/hooks/authHook";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
import { isValidImageUrl, normalizeQuillHtml } from "@repo/ui/lib/helperFunction";
import { Highlighter, SelectionProvider } from "react-selection-highlighter";

interface TestQuestionCardProps {
  testData: any;
  selectedAnswers: { [key: number]: string };
  onAnswerSelect: (questionId: number, answerId: string) => void;
  onSubmitAnswer?: (id: string, userAnswer: string | boolean) => void;
  selectedOption: string | null;
  setSelectedOption: (key: string) => void;
  onNextQuestion: (sessionId: string, sessionCompleted: boolean) => void;
  resultOnClickHandler: () => void;
  currentQuestionIndex: number;
  totalQuestions: number;
  submittedQuestions: number;
  processing: string | false;
  endSessionProcessing: boolean;
  onEndSession: (sessionId: string) => void;
  paper: string;
}

const TestQuestionCard = ({
  paper,
  testData,
  onEndSession,
  endSessionProcessing,
  selectedOption,
  setSelectedOption,
  resultOnClickHandler,
  selectedAnswers,
  onAnswerSelect,
  onSubmitAnswer,
  onNextQuestion,
  currentQuestionIndex,
  totalQuestions,
  submittedQuestions,
  processing,
}: TestQuestionCardProps) => {
  // console.log(testData, "testdata");
  const { flashcardFlaggedQuestions } = useAuth();
  const currentItem = testData?.[currentQuestionIndex];
  console.log(currentItem, "currentItem");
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

  // State for highlighting and crossing out
  const [highlights, setHighlights] = useState<HighlightRange[]>([]);
  const [crossedOutOptions, setCrossedOutOptions] = useState<Set<string>>(
    new Set()
  );
  // State for not relevant options
  const [notRelevantOptions, setNotRelevantOptions] = useState<Set<string>>(
    new Set()
  );
  // State for confirmation modal when changing submitted answer
  const [showChangeAnswerModal, setShowChangeAnswerModal] = useState(false);
  const [pendingAnswerKey, setPendingAnswerKey] = useState<string | null>(null);

  // Reset highlights and crossed-out options when question changes
  useEffect(() => {
    setHighlights([]);
    setCrossedOutOptions(new Set());
    setNotRelevantOptions(new Set());
  }, [currentQuestionIndex]);

  // Clear not relevant options when answer is submitted
  useEffect(() => {
    if (userAnswer) {
      setNotRelevantOptions(new Set());
    }
  }, [userAnswer]);

  // Check if current question is attempted
  const isCurrentFlagged = currentItem?.isFlagged === true;
  const isCurrentUnattempted =
    !isCurrentFlagged &&
    (currentItem?.isCorrect === undefined ||
      (currentItem?.isCorrect === false &&
        currentItem?.isFlagged === false &&
        !userAnswer));
  const isCurrentAttempted = !isCurrentUnattempted;

  // Handler for confirming answer change
  const handleConfirmChangeAnswer = () => {
    if (pendingAnswerKey) {
      setSelectedOption(pendingAnswerKey);
      setShowChangeAnswerModal(false);
      setPendingAnswerKey(null);
    }
  };
  const rawHtml = currentItem?.questionId?.questionText || "";

  const cleanHtml = rawHtml.replace(/&nbsp;/g, ' '); // replace &nbsp; with normal space
  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex flex-col gap-5 ">
        <div className="flex lg:flex-row flex-col justify-between gap-5 lg:items-center">
          <Typography
            variant="TSemibold14"
            className=" !font-arial text-darkGrey "
          >
            {`  ${currentItem?.questionId?.uniqueId}`}
          </Typography>
          <div className="flex flex-row flex-wrap   justify-end  items-end lg:items-center gap-2 lg:order-2 order-1">
            <div className="flex-row  flex   gap-2 self-end  w-auto">
              {!currentItem?.questionId?.isMiscellaneous && (
                <div className="!bg-primary/50 border border-primary    w-auto    h-[38px] rounded-[20px] px-4 justify-center flex items-center gap-[8px]">
                  <Typography
                    variant="TMedium16"
                    className="pt-[2px] !font-acorn flex-1 text-black text-center"
                  >
                    Miscellaneous
                  </Typography>
                </div>
              )}

              <div className="!bg-[#FEB5DF] border border-primay w-full sm:w-auto    h-[38px] rounded-[20px] px-4 justify-center flex items-center gap-[8px]">
                <Typography
                  variant="TMedium16"
                  className="pt-[2px] !font-acorn   text-black text-center"
                >
                  {currentItem?.questionId?.topic?.name}
                </Typography>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-between gap-5 items-center">
          <Typography
            variant="TSemibold14"
            className="text-darkGrey !font-arial  "
          >
            Choose the correct answer from the choices given below:
          </Typography>
          {/* {console.log(currentItem, "currentItem")} */}
          <Button
            size="icon"
            onClick={() =>
              onSubmitAnswer &&
              onSubmitAnswer(currentItem?._id, !isQuestionFlagged)
            }
            className="!bg-loss relative !min-w-0 flex items-center justify-center"
          // disabled={processing === "flag" || isQuestionFlagged}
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
        </div>

        <div className="flex flex-col gap-5 min-w-0">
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
                    }
                  );

                // Only render grid if there are valid images
                if (validImages && validImages.length > 0) {
                  return (
                    <div className="grid mb-5 mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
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
                            className="max-w-[240px] rounded-[8px] overflow-hidden w-full"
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
                                  imageUrl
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
              <div className="flex flex-col gap-5">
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
                        setShowChangeAnswerModal(true);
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
                        userAnswer={userAnswer}
                        isCorrect={isCorrect}
                        correctAnswerKey={correctAnswerKey}
                        isTestMode={true}
                        isNotRelevant={notRelevantOptions.has(option.key)}
                        onToggleNotRelevant={handleToggleNotRelevant}
                      />
                    );
                  }
                )}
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
        <div className="flex w-full   lg:flex-row flex-col gap-[10px] sm:gap-5 items-center justify-between">
          <Button
            onClick={() => onEndSession(currentItem?.sessionId || "")}
            loading={endSessionProcessing}
            loadingColor="#000000"
            className="bg-background sm:order-1 order-2 xl:px-7 !px-4 !min-w-full sm:!min-w-[217px] xl:!min-w-[257px] text-black"
          >
            <span className="pt-[2px]">End Practice & See Results</span>
          </Button>
          <div className="  grid grid-cols-2 w-full justify-center lg:justify-end sm:flex flex-row sm:order-2 order-1 items-center gap-[10px]">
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
                  selectedOption || ""
                )
              }
              className="bg-[#FEB5DF]  xl:!min-w-[173px] !min-w-[50%] md:!min-w-[143px] text-black sm:px-7 !px-4  "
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
                      currentItem?.sessionCompleted || false
                    );
                  }
                }}
                disabled={
                  currentQuestionIndex === totalQuestions - 1 ||
                  !isCurrentAttempted
                }
                className="xl:!min-w-[183px] md:!min-w-[143px] sm:px-7 !px-4   flex items-center justify-center"
              >
                <span className="pt-[2px]">Next Question</span>
                <MLPArrowRightIcon color="#fff" className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={() => {
                  onNextQuestion(
                    currentItem?.sessionId || "",
                    currentItem?.sessionCompleted || false
                  );
                }}
                disabled={currentQuestionIndex === totalQuestions - 1}
                className="xl:!min-w-[183px] md:!min-w-[143px] sm:px-7 !px-4   flex items-center justify-center"
              >
                <span className="pt-[2px]">Skip</span>
                {/* <MLPArrowRightIcon color="#fff" className="w-4 h-4" /> */}
              </Button>
            )}
          </div>
        </div>
      </div>
      {/* Confirmation Modal for Changing Submitted Answer */}
      <ConfirmationModal
        isOpen={showChangeAnswerModal}
        onClose={() => {
          setShowChangeAnswerModal(false);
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
