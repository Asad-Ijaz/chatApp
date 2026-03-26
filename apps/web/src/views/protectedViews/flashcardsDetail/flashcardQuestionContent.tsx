import {
  MLPArrowTopIcon,
  MLPFullFlagIcon,
  MLPCheckIcon,
} from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import React, { useState, useEffect, useRef } from "react";
import ImageWithModal from "@/components/shared/imageWithModal";
import parse from "html-react-parser";
import { Oval } from "react-loader-spinner";
import { useAuth } from "../../../lib/hooks/authHook";
import {
  isValidImageUrl,
  normalizeQuillHtml,
} from "@repo/ui/lib/helperFunction";
const FlipCardQuestionContent = ({
  currentCard,
  onFlip,
  submitSession,
  processing,
}: {
  currentCard: any;
  onFlip: (answerValue: string) => void;
  submitSession?: (id: string, userAnswer: string | boolean) => void;
  processing?: string | false;
}) => {
  const { flashcardFlaggedQuestions } = useAuth();
  const [isAnimating, setIsAnimating] = useState(false);
  const [answerValue, setAnswerValue] = useState<string>("");
  const [error, setError] = useState<string>("");
  const prevQuestionIdRef = useRef<string | null | undefined>(undefined);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

  // Reset answer value when card changes and load saved userAnswer from Redux
  useEffect(() => {
    const savedUserAnswer =
      currentCard?.userAnswer || currentCard?.question?.userAnswer;
    if (savedUserAnswer) {
      setAnswerValue(savedUserAnswer);
    } else {
      setAnswerValue("");
    }
    setError("");
  }, [currentCard]);

  const handleFlip = () => {
    // Validate if answer is empty
    if (!answerValue || answerValue.trim() === "") {
      setError("Answer is required");
      return;
    }
    setError("");
    onFlip(answerValue as string);
  };
  console.log(currentCard, answerValue, "@currentCarddata");
  return (
    <div className="relative w-full h-full   flex flex-stretch items-stretch ">
      <div className=" w-full relative z-30 bg-card left-4    gap-10   mx-auto flex flex-col  justify-end h-[670px] rounded-[24px] ">
        <div className="h-full overflow-y-auto">
          <div className="  h-full   sm:px-[30px]  px-5 2xl:py-10 py-8 mx-auto   w-full  self-center">
            <div className="flex flex-col justify-end h-full gap-[30px]  ">
              <div
                className={`flex flex-col  min-h-[350px] gap-[30px] transition-all duration-300 ease-out ${
                  isAnimating
                    ? "opacity-0 transform translate-y-4 scale-95"
                    : "opacity-100 transform translate-y-0 scale-100"
                }`}
              >
                <div className="w-full flex gap-2 items-center justify-between">
                  <Typography
                    variant="TSemibold14"
                    className=" !font-arial text-darkGrey !min-w-0 max-w-max "
                  >
                    {`  ${currentCard?.question?.uniqueId}`}
                  </Typography>
                  <Button
                    size="icon"
                    onClick={() =>
                      submitSession &&
                      submitSession(
                        currentCard?.question?._id,
                        !isQuestionFlagged
                      )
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
                <div className="w-full min-w-0 overflow-hidden max-w-full overflow-x-hidden">
                  <div
                    className="w-full max-w-max max-h-[150px] overflow-auto !font-arial 2xl:text-2xl sm:text-xl text-lg font-semibold leading-auto break-words"
                    style={{
                      wordBreak: "break-word",
                      overflowWrap: "break-word",
                    }}
                  >
                    {parse(
                      normalizeQuillHtml(
                        currentCard.question?.questionText || ""
                      )
                    )}
                  </div>
                </div>

                {(() => {
                  // Filter valid images first
                  const validImages =
                    currentCard?.question?.mediaForQuestion?.filter(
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
                                height={140}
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
              </div>
            </div>
          </div>
        </div>
        {/* apply end div empty for design  */}
        <div className="relative sm:px-[30px] mb-10  px-5">
          <Input
            placeholder="Write your answer.."
            className="!text-black   !px-6 !border-[#8D8D8B] bg-background "
            value={answerValue}
            onChange={(e) => {
              setAnswerValue(e.target.value);
              if (error) {
                setError("");
              }
            }}
            error={error}
          />
        </div>
        <div className="flex-end 2xl:h-[32px] h-[10px] w-full  "></div>
        <div
          onClick={handleFlip}
          className="self-end absolute bottom-0 left-0 flex-end 2xl:h-[52px] h-[45px] gap-[10px] rounded-b-[24px] bg-primary w-full flex items-center justify-center cursor-pointer"
        >
          <Typography variant="TMedium16" className="">
            Click to flip for answer
          </Typography>
          <Button
            variant="outline"
            size="icon"
            className=" border-dashed   !min-w-0 !w-5 !h-5      "
            // onClick={onFlip}
          >
            <MLPArrowTopIcon className="!size-[10px] " color="#000" />
          </Button>
        </div>
      </div>
      <div className="w-full  h-full bg-[#EEE7DA80] absolute flex items-end top-0 left-0 z-20 rounded-[24px]">
        <div className="2xl:h-[52px] h-[45px] rounded-b-[24px] bg-[#B7CBEA] w-full "></div>
      </div>
      <div className="w-full  h-full bg-[#EEE7DA4D] absolute top-0 flex items-end -left-4 z-10 rounded-[24px]">
        <div className="2xl:h-[52px] h-[45px] rounded-b-[24px] bg-[#C5D786] w-full "></div>
      </div>
    </div>
  );
};

export default FlipCardQuestionContent;
