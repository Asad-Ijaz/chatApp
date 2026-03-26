"use client";
import { Typography } from "@/components/shared/typography";
import React, { useRef, useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

// Import Swiper styles
import "swiper/css";

// Import icons
import {
  MLPArrowRightIcon,
  MLPCheckIcon,
  MLPFlagIcon,
} from "@repo/ui/components/shared/icons";

const HorizontalTimelineSwiper = ({
  testQuestionsArray,
  currentQuestionIndex,
  onQuestionIndexChange,
  isClickableAll = false,
}: {
  testQuestionsArray: any;
  currentQuestionIndex: number;
  onQuestionIndexChange: (index: number) => void;
  isClickableAll?: boolean;
}) => {
  const swiperRef = useRef<SwiperType | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(500);
  const [currentIndex, setCurrentIndex] = useState(currentQuestionIndex);
  const [swiperPosition, setSwiperPosition] = useState(currentQuestionIndex); // Track swiper's actual position
  const [maxVisitedIndex, setMaxVisitedIndex] = useState(currentQuestionIndex); // Track maximum visited index (for skipped questions)
  const [questions, setQuestions] = useState<any[]>(() => {
    return (
      testQuestionsArray?.map((q: any) => ({
        ...q,
      })) || []
    );
  });

  // Create a dependency string that changes when any question's status changes
  // Handle undefined/null values explicitly to ensure changes are detected
  const questionsStatusKey =
    testQuestionsArray
      ?.map(
        (q: any) =>
          `${q._id || q.id}-${q.isCorrect ?? "undefined"}-${q.isFlagged ?? false}-${q.userAnswer || ""}`,
      )
      .join("|") || "";

  // Sync questions when testQuestionsArray changes or when any question's status changes
  useEffect(() => {
    if (testQuestionsArray && testQuestionsArray.length > 0) {
      setQuestions(
        testQuestionsArray.map((q: any) => ({
          ...q,
        })),
      );
      // Initialize maxVisitedIndex to currentQuestionIndex when questions load
      if (currentQuestionIndex > maxVisitedIndex) {
        setMaxVisitedIndex(currentQuestionIndex);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testQuestionsArray, questionsStatusKey]);

  // Measure container width dynamically
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        // Subtract button widths and gaps (2 buttons * 30px + gap-4 * 2 = ~60px + 32px = ~92px)
        // But we want the swiper to take the remaining space, so we calculate it properly
        const buttonsWidth = 60; // 2 buttons * 30px
        const gaps = 32; // gap-4 * 2 (16px * 2)
        const padding = 32; // px-4 * 2 (16px * 2)
        const swiperWidth = width - buttonsWidth - gaps - padding;
        setContainerWidth(swiperWidth > 0 ? swiperWidth : 500);
      }
    };

    // Initial measurement with a small delay to ensure DOM is ready
    const timeoutId = setTimeout(updateWidth, 0);

    // Update on window resize
    window.addEventListener("resize", updateWidth);

    // Use ResizeObserver for more accurate measurements
    const resizeObserver = new ResizeObserver(updateWidth);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", updateWidth);
      resizeObserver.disconnect();
    };
  }, [questions]);

  // Sync swiper when currentQuestionIndex changes from parent
  // Swipe when reaching the center position (2nd item) of the 3 visible items
  useEffect(() => {
    if (swiperRef.current && currentQuestionIndex !== currentIndex) {
      const slidesPerView = questions?.length > 3 ? 3 : questions?.length;

      if (slidesPerView === 3) {
        // When showing 3 items, center is at position 1 (2nd item, 0-indexed)
        const centerPosition = swiperPosition + 1; // 2nd item (0-indexed: 0,1,2)

        // Always try to position so target item is at 2nd position (index 1)
        let newSwiperPosition = Math.max(0, currentQuestionIndex - 1);

        // Calculate maximum position where we can still show 3 items
        const maxSwiperPosition = Math.max(0, questions.length - 3);

        // Only cap if we absolutely must (when ideal position would go beyond available items)
        // This ensures we maintain 2nd position as much as possible
        if (newSwiperPosition > maxSwiperPosition && maxSwiperPosition > 0) {
          // Check where item would be if we use max position
          const itemPosAtMax = currentQuestionIndex - maxSwiperPosition;
          // If item would be beyond visible range at max, use ideal position (Swiper will handle showing available items)
          // Otherwise, use max to show as many items as possible
          if (itemPosAtMax < 3) {
            newSwiperPosition = maxSwiperPosition;
          }
          // else: keep newSwiperPosition = currentQuestionIndex - 1 to maintain 2nd position
        }

        // Swipe if target is at/past center position, or before current range
        if (
          currentQuestionIndex >= centerPosition ||
          currentQuestionIndex < swiperPosition
        ) {
          swiperRef.current.slideTo(newSwiperPosition);
          setSwiperPosition(newSwiperPosition);
        }
      } else {
        // For 3 or fewer items, use original logic
        const firstVisibleIndex = swiperPosition;
        const lastVisibleIndex = swiperPosition + slidesPerView - 1;
        const isOutsideVisibleRange =
          currentQuestionIndex < firstVisibleIndex ||
          currentQuestionIndex > lastVisibleIndex;

        if (isOutsideVisibleRange) {
          swiperRef.current.slideTo(currentQuestionIndex);
          setSwiperPosition(currentQuestionIndex);
        }
      }

      // Always update the current index (for highlighting)
      setCurrentIndex(currentQuestionIndex);
      // Update max visited index when navigating forward (to track skipped questions)
      if (currentQuestionIndex > maxVisitedIndex) {
        setMaxVisitedIndex(currentQuestionIndex);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex]);

  // Check if question is truly attempted (has answer or flagged) - for visual styling
  const isTrulyAttempted = (q: any) => {
    const isFlagged = q?.isFlagged === true;
    const isUnattempted =
      !isFlagged &&
      (q?.isCorrect === undefined ||
        (q?.isCorrect === false && q?.isFlagged === false && !q?.userAnswer));
    return !isUnattempted;
  };

  // Check if question is clickable (truly attempted OR visited/skipped)
  const isAttempted = (q: any, index?: number) => {
    if (isClickableAll) return true;
    // A question is clickable if it's truly attempted OR if it has been visited (even if skipped)
    const hasBeenVisited = index !== undefined && index <= maxVisitedIndex;
    return isTrulyAttempted(q) || hasBeenVisited;
  };

  const getNextAttemptedIndex = () => {
    for (let i = currentIndex + 1; i < questions.length; i++) {
      if (isAttempted(questions[i], i)) return i;
    }
    return null;
  };

  const getPrevAttemptedIndex = () => {
    for (let i = currentIndex - 1; i >= 0; i--) {
      if (isAttempted(questions[i], i)) return i;
    }
    return null;
  };

  const handleNext = () => {
    const nextIndex = getNextAttemptedIndex();
    if (nextIndex !== null && swiperRef.current) {
      const slidesPerView = questions?.length > 3 ? 3 : questions?.length;

      if (slidesPerView === 3) {
        // When showing 3 items, center is at position 1 (2nd item)
        const centerPosition = swiperPosition + 1;

        // Always try to position so nextIndex is at 2nd position (index 1)
        let newSwiperPosition = Math.max(0, nextIndex - 1);

        // Calculate maximum position where we can still show 3 items
        const maxSwiperPosition = Math.max(0, questions.length - 3);

        // Only cap if we absolutely must (when ideal position would go beyond available items)
        if (newSwiperPosition > maxSwiperPosition && maxSwiperPosition > 0) {
          const itemPosAtMax = nextIndex - maxSwiperPosition;
          if (itemPosAtMax < 3) {
            newSwiperPosition = maxSwiperPosition;
          }
          // else: keep newSwiperPosition = nextIndex - 1 to maintain 2nd position
        }

        // Swipe if next index is at or past the center position
        if (nextIndex >= centerPosition) {
          swiperRef.current.slideTo(newSwiperPosition);
          setSwiperPosition(newSwiperPosition);
        }
      } else {
        // For 3 or fewer items, use original logic
        const lastVisibleIndex = swiperPosition + slidesPerView - 1;
        if (nextIndex > lastVisibleIndex) {
          swiperRef.current.slideTo(nextIndex);
          setSwiperPosition(nextIndex);
        }
      }

      // Always update the index and notify parent
      setCurrentIndex(nextIndex);
      onQuestionIndexChange(nextIndex);
    }
  };

  const handlePrev = () => {
    const prevIndex = getPrevAttemptedIndex();
    if (prevIndex !== null && swiperRef.current) {
      const slidesPerView = questions?.length > 3 ? 3 : questions?.length;

      if (slidesPerView === 3) {
        // When showing 3 items, center is at position 1 (2nd item)
        const centerPosition = swiperPosition + 1;

        // Always try to position so prevIndex is at 2nd position (index 1)
        let newSwiperPosition = Math.max(0, prevIndex - 1);

        // Calculate maximum position where we can still show 3 items
        const maxSwiperPosition = Math.max(0, questions.length - 3);

        // Only cap if we absolutely must (when ideal position would go beyond available items)
        if (newSwiperPosition > maxSwiperPosition && maxSwiperPosition > 0) {
          const itemPosAtMax = prevIndex - maxSwiperPosition;
          if (itemPosAtMax < 3) {
            newSwiperPosition = maxSwiperPosition;
          }
          // else: keep newSwiperPosition = prevIndex - 1 to maintain 2nd position
        }

        // Swipe if previous index is before the center position
        if (prevIndex < centerPosition) {
          swiperRef.current.slideTo(newSwiperPosition);
          setSwiperPosition(newSwiperPosition);
        }
      } else {
        // For 3 or fewer items, use original logic
        const firstVisibleIndex = swiperPosition;
        if (prevIndex < firstVisibleIndex) {
          swiperRef.current.slideTo(prevIndex);
          setSwiperPosition(prevIndex);
        }
      }

      // Always update the index and notify parent
      setCurrentIndex(prevIndex);
      onQuestionIndexChange(prevIndex);
    }
  };

  const getCircleStyles = (
    isCorrect?: boolean,
    isFlagged?: boolean,
    userAnswer?: string,
  ) => {
    if (isFlagged === true && !userAnswer) {
      return "!bg-loss    ";
    }
    // Unattempted: isCorrect is undefined OR (isCorrect is false AND isFlagged is false AND no userAnswer)
    const isUnattempted =
      isCorrect === undefined ||
      (isCorrect === false && isFlagged === false && !userAnswer);

    if (isUnattempted) {
      return " border-[#8D8D8B]  border-2  bg-background    ";
    }

    return "bg-accent3 text-black";
  };

  const getConnectingLineStyles = (
    isCorrect?: boolean,
    isFlagged?: boolean,
    userAnswer?: string | null,
  ) => {
    // Check if question is attempted
    const isUnattempted =
      isCorrect === undefined ||
      (isCorrect === false && isFlagged === false && !userAnswer);
    if (isFlagged === true && !userAnswer) {
      return "border-loss";
    } else if (!isUnattempted) {
      return "border-accent3";
    }

    // Unattempted - use gray
    else {
      return "border-[#8D8D8B]  ";
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full flex items-center gap-4 px-4 relative"
    >
      {/* LEFT button */}
      <button
        onClick={handlePrev}
        disabled={getPrevAttemptedIndex() === null}
        className="w-[30px] h-[30px] bg-black rounded-full flex items-center justify-center disabled:opacity-50"
      >
        <MLPArrowRightIcon color="#fff" className="rotate-180" />
      </button>

      {/* Swiper */}
      <div
        className="relative w-full overflow-hidden"
        style={{ width: containerWidth }}
      >
        <Swiper
          direction="horizontal"
          slidesPerView={questions?.length > 3 ? 3 : questions?.length}
          breakpoints={{
            // Mobile: show up to 3 items
            0: {
              slidesPerView: questions.length >= 3 ? 3 : questions.length,
            },
            // Tablet: show up to 5 items
            768: {
              slidesPerView: questions.length >= 5 ? 5 : questions.length,
            },
            // Desktop: show up to 6 items
            1024: {
              slidesPerView: questions.length >= 7 ? 6 : questions.length,
            },
          }}
          centeredSlides={false}
          allowTouchMove={true}
          onSwiper={(sw) => {
            swiperRef.current = sw;
            // Initialize swiperPosition when swiper is ready
            if (sw && sw.activeIndex !== undefined) {
              setSwiperPosition(sw.activeIndex);
            }
          }}
          onSlideChange={(swiper) => {
            // Update swiperPosition when swiper actually moves (via touch or programmatic)
            setSwiperPosition(swiper.activeIndex);
          }}
          className="w-full h-full"
        >
          {questions.map((question, index) => {
            const isActive = index === currentIndex;
            const nextQuestion =
              index < questions.length - 1 ? questions[index + 1] : null;
            const attempted = isAttempted(question, index); // For clickability
            const trulyAttempted = isTrulyAttempted(question); // For visual styling
            const isFlagged = question?.isFlagged === true;
            const isCorrect = question?.isCorrect === true;
            const isInCorrect =
              question?.isCorrect === false &&
              !isFlagged &&
              question?.userAnswer;

            return (
              <SwiperSlide
                key={question?._id || question?.id}
                className="relative flex justify-center items-center"
              >
                <div
                  onClick={() => {
                    if (!attempted) return; // Prevent click on unattempted
                    const slidesPerView =
                      questions?.length > 3 ? 3 : questions?.length;

                    if (slidesPerView === 3) {
                      // When showing 3 items, center clicked item at position 1 (2nd position)
                      // Always try to position so clicked item is at 2nd position (index 1)
                      let newSwiperPosition = Math.max(0, index - 1);

                      // Calculate maximum position where we can still show 3 items
                      const maxSwiperPosition = Math.max(
                        0,
                        questions.length - 3,
                      );

                      // Only cap if we absolutely must (when ideal position would go beyond available items)
                      if (
                        newSwiperPosition > maxSwiperPosition &&
                        maxSwiperPosition > 0
                      ) {
                        const itemPosAtMax = index - maxSwiperPosition;
                        if (itemPosAtMax < 3) {
                          newSwiperPosition = maxSwiperPosition;
                        }
                        // else: keep newSwiperPosition = index - 1 to maintain 2nd position
                      }

                      swiperRef.current?.slideTo(newSwiperPosition);
                      setSwiperPosition(newSwiperPosition);
                    } else {
                      // For 3 or fewer items, use original logic
                      const firstVisibleIndex = swiperPosition;
                      const lastVisibleIndex =
                        swiperPosition + slidesPerView - 1;
                      if (
                        index < firstVisibleIndex ||
                        index > lastVisibleIndex
                      ) {
                        swiperRef.current?.slideTo(index);
                        setSwiperPosition(index);
                      }
                    }

                    setCurrentIndex(index);
                    onQuestionIndexChange(index);
                  }}
                  className={`relative m-auto w-[30px] h-[30px] rounded-full flex items-center justify-center font-semibold z-10 transition-all
                    ${
                      isActive
                        ? "bg-white border-2 border-black cursor-default"
                        : getCircleStyles(
                            question?.isCorrect,
                            question?.isFlagged,
                            question?.userAnswer,
                          )
                    }
                    ${
                      !attempted
                        ? "pointer-events-none cursor-not-allowed"
                        : "cursor-pointer"
                    }
                  `}
                >
                  {trulyAttempted && (
                    <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
                      <div className="w-full h-full bg-accent3 rounded-full flex items-center justify-center">
                        <MLPCheckIcon color="#000" className="size-2" />
                      </div>
                    </div>
                  )}
                  {isFlagged && !question?.userAnswer && (
                    <div className="absolute top-0 -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
                      <div className="w-full h-full bg-loss rounded-full flex items-center justify-center">
                        <MLPFlagIcon color="#000" className="size-[6px]" />
                      </div>
                    </div>
                  )}
                  {isFlagged && question?.userAnswer && (
                    <>
                      <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
                        <div className="w-full h-full bg-accent3 rounded-full flex items-center justify-center">
                          <MLPCheckIcon color="#000" className="size-2" />
                        </div>
                      </div>
                      <div className="absolute top-[2px] -left-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
                        <div className="w-full h-full bg-loss rounded-full flex items-center justify-center">
                          <MLPFlagIcon color="#000" className="size-[6px]" />
                        </div>
                      </div>
                    </>
                  )}

                  {trulyAttempted ? (
                    <Typography variant="TSemibold16" className="">
                      {index + 1}
                    </Typography>
                  ) : (
                    <Typography
                      variant="TSemibold16"
                      className={
                        isActive || isClickableAll
                          ? "!text-black"
                          : "text-darkGrey"
                      }
                    >
                      {index + 1}
                    </Typography>
                  )}
                </div>

                {nextQuestion && (
                  <div
                    className={`border-t-2 absolute left-1/2 top-1/2 -translate-y-1/2 border-dashed ${getConnectingLineStyles(
                      nextQuestion?.isCorrect,
                      nextQuestion?.isFlagged,
                      nextQuestion?.userAnswer,
                    )}`}
                    style={{
                      width: `calc(100% - 30px)`,
                      marginLeft: "15px",
                    }}
                  />
                )}
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      {/* RIGHT button */}
      <button
        onClick={handleNext}
        disabled={getNextAttemptedIndex() === null}
        className="w-[30px] h-[30px] bg-black rounded-full flex items-center justify-center disabled:opacity-50"
      >
        <MLPArrowRightIcon color="#fff" />
      </button>
    </div>
  );
};

export default HorizontalTimelineSwiper;
