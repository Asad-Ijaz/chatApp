import { MLPCheckIcon, MLPFullFlagIcon } from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import QuestionCard from "../../../components/shared/questionCard";
import { Oval } from "react-loader-spinner";
import HighlightableText, {
  HighlightRange,
} from "../../../components/shared/highlightableText";
import ImageWithModal from "@/components/shared/imageWithModal";
import parse from "html-react-parser";
import { useAuth } from "../../../lib/hooks/authHook";
import { isValidImageUrl, normalizeQuillHtml } from "@repo/ui/lib/helperFunction";

const TumourQuestionContent = ({
  currentCard,
  submitSession,
  selectedOption,
  setSelectedOption,
  processing,
}: {
  currentCard: any;
  submitSession?: (id: string, userAnswer: string | boolean) => void;
  selectedOption: string | null;
  setSelectedOption: (key: string) => void;
  processing: string | false;
}) => {
  const { flashcardFlaggedQuestions } = useAuth();
  const [isAnimating, setIsAnimating] = useState(false);
  const prevQuestionIdRef = React.useRef<string | null | undefined>(undefined);
  const animationTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const debounceTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // State for highlighting and crossing out
  const [highlights, setHighlights] = useState<HighlightRange[]>([]);
  const [crossedOutOptions, setCrossedOutOptions] = useState<Set<string>>(
    new Set()
  );
  // State for not relevant options
  const [notRelevantOptions, setNotRelevantOptions] = useState<Set<string>>(
    new Set()
  );

  // Check if current question is flagged based on flashcardFlaggedQuestions array
  const questionId = currentCard?.question?._id || currentCard?._id;
  const isQuestionFlaggedInArray =
    questionId &&
    flashcardFlaggedQuestions &&
    Array.isArray(flashcardFlaggedQuestions)
      ? flashcardFlaggedQuestions.includes(questionId)
      : false;

  // Show flag as checked if question is in array OR if currentCard.isFlagged is true
  const isQuestionFlagged =
    isQuestionFlaggedInArray || currentCard?.isFlagged || false;

  useEffect(() => {
    // Get stable question ID
    const questionId = currentCard?.question?._id || currentCard?._id;

    null;

    // Reset ref if card becomes empty (navigated away)
    if (!currentCard) {
      prevQuestionIdRef.current = undefined;
      setIsAnimating(false);
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
        animationTimeoutRef.current = null;
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
      return;
    }

    // Skip if question ID not available
    if (!questionId) {
      return;
    }

    // Only animate if question ID actually changed
    const isInitialLoad = prevQuestionIdRef.current === undefined;
    const isSameQuestion = prevQuestionIdRef.current === questionId;

    // Reset highlights and crossed-out options when question changes
    if (prevQuestionIdRef.current !== questionId) {
      setHighlights([]);
      setCrossedOutOptions(new Set());
      setNotRelevantOptions(new Set());
    }

    // Don't animate on initial load or same question
    if (isInitialLoad || isSameQuestion) {
      prevQuestionIdRef.current = questionId;
      return;
    }

    // Question changed - debounce to wait for data to stabilize
    // This prevents multiple animations when navigating back and data loads rapidly
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      // Double-check question ID hasn't changed during debounce
      const currentQuestionId = currentCard?.question?._id || currentCard?._id;

      null;

      if (
        currentQuestionId === questionId &&
        prevQuestionIdRef.current !== questionId
      ) {
        prevQuestionIdRef.current = questionId;
        setIsAnimating(true);
        animationTimeoutRef.current = setTimeout(() => {
          setIsAnimating(false);
          animationTimeoutRef.current = null;
        }, 300);
      }
    }, 150);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
        animationTimeoutRef.current = null;
      }
    };
  }, [currentCard]);

  // Clear not relevant options when answer is submitted
  useEffect(() => {
    const userAnswer =
      currentCard?.userAnswer || currentCard?.question?.userAnswer;
    if (userAnswer) {
      setNotRelevantOptions(new Set());
    }
  }, [currentCard?.userAnswer, currentCard?.question?.userAnswer]);
  console.log(currentCard, "@currentCard");
  
  
  return (
    <div
      className={`flex relative flex-col justify-between gap-5 transition-all duration-300 ease-out w-full min-w-0 ${
        isAnimating
          ? "opacity-0 transform translate-y-4 scale-95"
          : "opacity-100 transform translate-y-0 scale-100"
      }`}
    >
      <div className="flex justify-between items-center gap-3">
        <Typography
          variant="TSemibold14"
          className=" !font-arial text-darkGrey "
        >
          <span className="!font-normal  ">
            {" "}
            {`  ${currentCard?.question?.uniqueId}`}
          </span>
        </Typography>
        <Button
          size="icon"
          onClick={() =>
            submitSession &&
            submitSession(currentCard?.question?._id, !isQuestionFlagged)
          }
          className="!bg-loss relative !min-w-0 flex items-center justify-center"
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
      <div className="flex justify-between gap-5 items-center">
        <Typography variant="TSemibold14" className="text-darkGrey !font-arial">
          Choose the correct answer from the choices given below:
        </Typography>
      </div>
      {(() => {
        // Filter valid images first
        const validImages = currentCard?.question?.mediaForQuestion?.filter(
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
            <div className="grid  mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
              {validImages.map((item: any, index: number) => {
                const imageUrl = item.url.trim();
                const isExternalUrl =
                  imageUrl.startsWith("http://") ||
                  imageUrl.startsWith("https://");

                const stableKey =
                  item?._id || `${imageUrl}-${index}` || `media-${index}`;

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
                        console.error("Image failed to load:", imageUrl);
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

      <div className="w-full min-w-0 overflow-hidden">
        <Typography
          variant="TSemibold20"
          as="div"
          className="!font-arial w-full min-w-0"
        >
          <div className="ql-snow qlsnowEditor w-full min-w-0">
            <div
              className="ql-editor break-words w-full max-w-full overflow-x-hidden min-w-0"
              style={{ wordBreak: "break-word", overflowWrap: "break-word" }}
            >
             {parse(normalizeQuillHtml(currentCard.question?.questionText))}

            </div>
          </div>
        </Typography>
      </div>
      <div className="flex flex-col gap-5   ">
        {currentCard?.question?.optionsForAnswer?.map((option: any) => {
          const userAnswer =
            currentCard?.userAnswer || currentCard?.question?.userAnswer;
          const isCorrect = currentCard?.isCorrect;
          const correctAnswerKey = currentCard?.question?.correctAnswer;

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

          return (
            <QuestionCard
              key={option.key}
              options={option}
              selectedOption={selectedOption}
              setSelectedOption={(key: string) => setSelectedOption(key)}
              disabled={!!userAnswer}
              // disabled={!!userAnswer || currentCard?.isFlagged}
              userAnswer={userAnswer}
              isCorrect={isCorrect}
              correctAnswerKey={correctAnswerKey}
              isNotRelevant={notRelevantOptions.has(option.key)}
              onToggleNotRelevant={handleToggleNotRelevant}
            />
          );
        })}
      </div>
    </div>
  );
};

export default TumourQuestionContent;
