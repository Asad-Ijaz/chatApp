import { Button } from "@/components/ui/button";
import ChatBox from "@/components/shared/chatBox";
import React, { useState, useEffect } from "react";
import TumourQuestionContent from "./tumourQuestionContent";
import TumourAnswerContent from "./tumourAnswerContent";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
const TumourFlipCard = ({
  data,
  currentCardIndex,
  goToNextCardHandler,
  goToPreviousCardHandler,
  submitSession,
  processing,
  isAnswerSubmitted,
}: {
  data: any;
  currentCardIndex: number;
  goToNextCardHandler: (id: string) => void;
  goToPreviousCardHandler: (id: string) => void;
  submitSession: (id: string, userAnswer: string) => void;
  processing: string | false;
  isAnswerSubmitted: boolean;
}) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Initialize selected option from userAnswer when card changes
  useEffect(() => {
    const currentCard = data[currentCardIndex];
    // Check both possible locations for userAnswer (top level or nested in question)
    const userAnswer =
      currentCard?.userAnswer || currentCard?.question?.userAnswer;
    // If userAnswer exists (from previous submission), restore it
    // Otherwise, reset to null (allows answering even on flagged questions)
    if (userAnswer) {
      setSelectedOption(userAnswer);
    } else {
      setSelectedOption(null);
    }
  }, [currentCardIndex, data]);

  console.log(data, "@dataquestion");
  interface FlashCardData {
    id: string;
    question: string;
    answer: string;
    explanation: string;
    image?: string;
    references?: string[];
    options?: {
      id: string;
      text: string;
      isCorrect: boolean;
      isSelected: boolean;
    }[];
  }

  const flipCardContent = () => {
    return (
      <div className=" w-full relative z-30 bg-card gap-10 mx-auto min-h-max rounded-[24px] ">
        <div className="  sm:p-[30px] p-5    justify-between   flex flex-col gap-[30px] w-full h-full  ">
          <TumourQuestionContent
            currentCard={data[currentCardIndex]}
            selectedOption={selectedOption as string | null}
            setSelectedOption={(key: string) => setSelectedOption(key)}
            processing={processing as string | false}
            submitSession={(id: string, userAnswer: string | boolean) =>
              submitSession(id, userAnswer as string)
            }
          />
          <div className="flex flex-col gap-[30px] ">
            {/* Show answer content if user has submitted an answer (regardless of flag status) */}
            {(data[currentCardIndex]?.userAnswer ||
              data[currentCardIndex]?.question?.userAnswer) && (
              <TumourAnswerContent currentCard={data[currentCardIndex]} />
            )}
            <div className="flex justify-between w-full  gap-3 items-center lg:flex-row flex-col-reverse ">
              <Button
                variant="outline"
                disabled={currentCardIndex === 0 ? true : false}
                className={` !text-black sm:px-7 px-0 md:w-auto  w-full       sm:!min-w-0  flex items-center sm:gap-2 gap-1  transition-all duration-200 ${
                  currentCardIndex === 0
                    ? "opacity-50 cursor-not-allowed hover:opacity-50"
                    : "hover:border-primary hover:bg-primary/10 hover:scale-105 active:scale-95"
                }`}
                onClick={() =>
                  goToPreviousCardHandler(data[currentCardIndex]?.question?._id)
                }
              >
                <ChevronLeft className="w-4 h-4 text-black" />{" "}
                {/* <span className="md:block hidden mt-1  "> */}
                <span className="mt-[4px]">Previous Question</span>
              </Button>
              <div className="flex items-center gap-[10px] w-full md:w-auto md:justify-end max-w-full">
                <Button
                  variant="secondaryBg"
                  disabled={
                    !selectedOption ||
                    (typeof processing === "string" &&
                      processing === selectedOption) ||
                    !!(
                      data[currentCardIndex]?.userAnswer ||
                      data[currentCardIndex]?.question?.userAnswer
                    )
                  }
                  // disabled={
                  //   !selectedOption ||
                  //   (typeof processing === "string" &&
                  //     processing === selectedOption) ||
                  //   !!(
                  //     data[currentCardIndex]?.userAnswer ||
                  //     data[currentCardIndex]?.question?.userAnswer
                  //   ) ||
                  //   data[currentCardIndex]?.isFlagged
                  // }
                  loading={
                    typeof processing === "string" &&
                    processing === selectedOption &&
                    processing !== "flag"
                  }
                  className={` !text-black flex-1 md:flex-initial    min-w-0   flex items-center justify-center gap-2 transition-all duration-200 
            `}
                  onClick={() =>
                    selectedOption &&
                    submitSession(
                      data[currentCardIndex]?.question?._id,
                      selectedOption
                    )
                  }
                >
                  <span className="mt-1">Submit Answer</span>
                </Button>
                <Button
                  disabled={
                    !data ||
                    data.length === 0 ||
                    currentCardIndex >= data.length - 1
                  }
                  className={` flex-1 md:flex-initial   min-w-0   flex items-center justify-center gap-1 sm:gap-2 transition-all duration-200 ${
                    !data ||
                    data.length === 0 ||
                    currentCardIndex >= data.length - 1
                      ? "opacity-50 cursor-not-allowed hover:opacity-50 !bg-opacity-80 "
                      : ""
                  }`}
                  onClick={() =>
                    goToNextCardHandler(data[currentCardIndex]?.question?._id)
                  }
                >
                  {/* <span className="!leading-none md:flex hidden items-center mt-1  gap-[10px]  "> */}
                  <span className="!leading-none  items-center mt-1  gap-[10px]  ">
                    Next Question{" "}
                  </span>{" "}
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {flipCardContent()}

      {/* <ChatBox /> */}
    </>
  );
};

export default TumourFlipCard;
