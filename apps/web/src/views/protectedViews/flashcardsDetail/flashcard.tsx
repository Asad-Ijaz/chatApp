import { MLPCheckIcon, MLPCloseIcon } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import ChatBox from "@/components/shared/chatBox";
import React, { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { setSubmitAnswerFlashcard } from "../../../lib/store/slices/flashCardSlice";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-flip";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { EffectFlip } from "swiper/modules";
import FlipCardQuestionContent from "./flashcardQuestionContent";
import FlipCardAnswerContent from "./flashcardAnswerContent";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { Typography } from "@/components/shared/typography";

const FlipFlashCard = ({
  data,
  currentCardIndex,
  goToNextCardHandler,
  goToPreviousCardHandler,
  submitSession,
  processingButton,
  stillLearningCount,
  iKnowCount,
}: {
  data: any;
  currentCardIndex: number;
  goToNextCardHandler: (id: string) => void;
  goToPreviousCardHandler: (id: string) => void;
  submitSession: (id: string, userAnswer: string | boolean) => void;
  processingButton: string | false;
  stillLearningCount: number;
  iKnowCount: number;
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [userAnswerValue, setUserAnswerValue] = useState<string>("");
  const swiperRef = useRef<SwiperType | null>(null);
  const dispatch = useDispatch();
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

  // Load saved userAnswer from Redux when card changes
  useEffect(() => {
    const currentCard = data[currentCardIndex];
    const savedUserAnswer =
      currentCard?.userAnswer || currentCard?.question?.userAnswer;
    if (savedUserAnswer) {
      setUserAnswerValue(savedUserAnswer);
    } else {
      setUserAnswerValue("");
    }
  }, [currentCardIndex, data]);

  const handleFlip = (answerValue?: string) => {
    // Store the answer value when flipping to answer (from question side)
    if (answerValue !== undefined) {
      setUserAnswerValue(answerValue);
      // Save userAnswer to Redux when flipping to answer
      const currentCard = data[currentCardIndex];
      const questionId = currentCard?.question?._id || currentCard?._id;
      if (questionId) {
        dispatch(
          setSubmitAnswerFlashcard({
            questionId: questionId,
            userAnswer: answerValue,
          })
        );
      }
    }
    if (swiperRef.current) {
      const currentSlide = swiperRef.current.activeIndex;
      if (currentSlide === 0) {
        swiperRef.current.slideTo(1); // Go to answer
      } else {
        swiperRef.current.slideTo(0); // Go to question
      }
    }
  };
  console.log(currentCardIndex, "cardIndex");
  const flipCardContent = () => {
    return (
      <div className="relative w-full h-full px-5">
        <Swiper
          effect={"flip"}
          grabCursor={true}
          pagination={false}
          navigation={false}
          modules={[EffectFlip]}
          className="w-full h-full "
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          onSlideChange={(swiper) => {
            setIsFlipped(swiper.activeIndex === 1);
          }}
          allowTouchMove={false}
        >
          <SwiperSlide className="!w-full !h-full">
            <FlipCardQuestionContent
              currentCard={data[currentCardIndex]}
              onFlip={handleFlip}
              submitSession={submitSession}
              processing={processingButton}
            />
          </SwiperSlide>
          <SwiperSlide className="!w-full !h-full">
            <FlipCardAnswerContent
              currentCard={data[currentCardIndex]}
              onFlip={handleFlip}
              userAnswer={userAnswerValue}
            />
          </SwiperSlide>
        </Swiper>
      </div>
    );
  };
  useEffect(() => {
    // Reset to question side when card changes
    setIsFlipped(false);
    // Don't reset userAnswerValue here - it will be loaded from Redux
    if (swiperRef.current) {
      swiperRef.current.slideTo(0);
    }
  }, [currentCardIndex]);
  {
    console.log(data[currentCardIndex]?.question?.topic?._id, "@isisis");
  }
  return (
    <div className="w-full">
      {flipCardContent()}

      <div className="flex justify-between   w-full gap-3 items-center mt-6">
        <div className="flex flex-col w-full gap-2">
          <div className="block  w-full xl:hidden">
            {isFlipped ? (
              // Show when FlipCardQuestionContent is displayed
              <div className="flex    justify-center flex-wrap w-full  md:gap-4 gap-2  ">
                <div className="flex items-center md:gap-[10px] sm:gap-2 gap-1  ">
                  <div className="w-10 h-10 bg-[#FFBEBE] rounded-full text-sm font-semibold font-acorn flex items-center justify-center">
                    {stillLearningCount}
                  </div>
                  <Button
                    loading={processingButton === "stillLearning"}
                    disabled={
                      (typeof processingButton === "string" &&
                        processingButton === "stillLearning") ||
                      data[currentCardIndex]?.isAttempted === true
                    }
                    onClick={() =>
                      submitSession(
                        data[currentCardIndex]?.question?._id,
                        "stillLearning"
                      )
                    }
                    className="!min-w-0 max-w-max  !text-xs sm:!text-sm   text-black    !h-10 bg-[#FFBEBE] flex items-center gap-[5px] "
                  >
                    Still Learning
                  </Button>
                </div>
                <div className="flex items-center md:gap-[10px] sm:gap-2 gap-1  ">
                  <Button
                    loading={processingButton === "iKnow"}
                    disabled={
                      (typeof processingButton === "string" &&
                        processingButton === "iKnow") ||
                      data[currentCardIndex]?.isAttempted === true
                    }
                    onClick={() =>
                      submitSession(
                        data[currentCardIndex]?.question?._id,
                        "iKnow"
                      )
                    }
                    className="!text-xs sm:!text-sm !min-w-0 max-w-max text-black  !h-10 bg-[#C5D786] flex items-center gap-[5px] "
                  >
                    <MLPCheckIcon color="#000" /> I know
                  </Button>
                  <div className="w-10 h-10 bg-[#C5D786] rounded-full text-sm font-semibold font-acorn flex items-center justify-center">
                    {iKnowCount}
                  </div>
                </div>
              </div>
            ) : (
              // Show when FlipCardAnswerContent is displayed
              <></>
            )}
          </div>
          <div className="flex flex-row items-center justify-between w-full gap-2">
            <Button
              variant="outline"
              disabled={currentCardIndex === 0 ? true : false}
              className={`!h-9  sm:!px-7 !px-0     sm:!w-auto !w-9 sm:!min-w-0  flex items-center gap-2   transition-all duration-200 ${
                currentCardIndex === 0
                  ? "opacity-50 cursor-not-allowed hover:opacity-50"
                  : "hover:border-primary hover:bg-primary/10 hover:scale-105 active:scale-95"
              }`}
              // onClick={currentCardIndex === 0 ? undefined : goToPreviousCard}
              onClick={() =>
                goToPreviousCardHandler(data[currentCardIndex]?.question?._id)
              }
            >
              <ChevronLeft className="w-4 h-4 text-black md:block hidden" />{" "}
              <span className=" block  mt-1  ">Previous</span>
            </Button>

            <div className="xl:block hidden w-full">
              {isFlipped ? (
                // Show when FlipCardQuestionContent is displayed
                <div className="flex   justify-center items-center w-full md:gap-4 gap-2  ">
                  <div className="flex items-center md:gap-[10px] sm:gap-2 gap-1  ">
                    <div className="w-10 h-10 bg-[#FFBEBE] rounded-full text-sm font-semibold font-acorn flex items-center justify-center">
                      {stillLearningCount}
                    </div>
                    <Button
                      loading={processingButton === "stillLearning"}
                      disabled={
                        (typeof processingButton === "string" &&
                          processingButton === "stillLearning") ||
                        data[currentCardIndex]?.isAttempted === true
                      }
                      onClick={() =>
                        submitSession(
                          data[currentCardIndex]?.question?._id,
                          "stillLearning"
                        )
                      }
                      className="sm:!min-w-0 sm:w-[54px] lg:w-[144px] text-black !text-sm  !h-10 bg-[#FFBEBE] flex items-center gap-[5px] "
                    >
                      <MLPCloseIcon color="#000" />{" "}
                      <span className="lg:block hidden   ">Still Learning</span>
                    </Button>
                  </div>
                  <div className="flex items-center md:gap-[10px] sm:gap-2 gap-1  ">
                    <Button
                      loading={processingButton === "iKnow"}
                      disabled={
                        (typeof processingButton === "string" &&
                          processingButton === "iKnow") ||
                        data[currentCardIndex]?.isAttempted === true
                      }
                      onClick={() =>
                        submitSession(
                          data[currentCardIndex]?.question?._id,
                          "iKnow"
                        )
                      }
                      className="!min-w-0 w-[54px] lg:w-[107px] text-black  !h-10 bg-[#C5D786] flex items-center gap-[5px] "
                    >
                      <MLPCheckIcon color="#000" />{" "}
                      <span className="lg:block hidden  ">I know</span>
                    </Button>
                    <div className="w-10 h-10 bg-[#C5D786] rounded-full text-sm font-semibold font-acorn flex items-center justify-center">
                      {iKnowCount}
                    </div>
                  </div>
                </div>
              ) : (
                // Show when FlipCardAnswerContent is displayed
                <></>
              )}
            </div>

            <Button
              disabled={
                !data ||
                data.length === 0 ||
                currentCardIndex >= data.length - 1
              }
              className={`!h-9 sm:!px-7 !px-0   sm:!w-auto !w-9 sm:!min-w-0  flex items-center gap-2   transition-all duration-200 ${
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
              <span className="!leading-none flex  items-center mt-1  gap-[10px]  ">
                Next
              </span>{" "}
              <ChevronRight className="w-4 h-4 md:block hidden" />
            </Button>
          </div>
        </div>
      </div>
      {/* <ChatBox /> */}
    </div>
  );
};

export default FlipFlashCard;
