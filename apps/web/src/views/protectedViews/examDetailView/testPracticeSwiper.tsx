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
  MLPCloseIcon,
  MLPFlagIcon,
} from "@repo/ui/components/shared/icons";

const TestPracticeSwiper = ({
  testQuestionsArray,
  currentQuestionIndex,
  onQuestionIndexChange,
}: {
  testQuestionsArray: any;
  currentQuestionIndex: number;
  onQuestionIndexChange: (index: number) => void;
}) => {
  const swiperRef = useRef<SwiperType | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerHeight, setContainerHeight] = useState<number>(420);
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
          `${q._id || q.id}-${q.isCorrect ?? "undefined"}-${q.isFlagged ?? false}-${q.userAnswer || ""}`
      )
      .join("|") || "";

  // Sync questions when testQuestionsArray changes or when any question's status changes
  useEffect(() => {
    if (testQuestionsArray && testQuestionsArray.length > 0) {
      setQuestions(
        testQuestionsArray.map((q: any) => ({
          ...q,
        }))
      );
      // Initialize maxVisitedIndex to currentQuestionIndex when questions load
      if (currentQuestionIndex > maxVisitedIndex) {
        setMaxVisitedIndex(currentQuestionIndex);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testQuestionsArray, questionsStatusKey]);

  // Measure container height dynamically
  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        const height = containerRef.current.offsetHeight;
        // Subtract button heights and gaps (2 buttons * 30px + gap-4 * 2 = ~60px + 32px = ~92px)
        // But we want the swiper to take the remaining space, so we calculate it properly
        const buttonsHeight = 60; // 2 buttons * 30px
        const gaps = 32; // gap-4 * 2 (16px * 2)
        const padding = 32; // p-4 * 2 (16px * 2)
        const swiperHeight = height - buttonsHeight - gaps - padding;
        setContainerHeight(swiperHeight > 0 ? swiperHeight : 420);
      }
    };

    // Initial measurement with a small delay to ensure DOM is ready
    const timeoutId = setTimeout(updateHeight, 0);

    // Update on window resize
    window.addEventListener("resize", updateHeight);

    // Use ResizeObserver for more accurate measurements
    const resizeObserver = new ResizeObserver(updateHeight);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", updateHeight);
      resizeObserver.disconnect();
    };
  }, [questions]);

  // Sync swiper when currentQuestionIndex changes from parent
  // Swipe when reaching the center position (4th item) of the 7 visible items
  useEffect(() => {
    if (swiperRef.current && currentQuestionIndex !== currentIndex) {
      const slidesPerView = questions?.length > 7 ? 7 : questions?.length;

      if (slidesPerView === 7) {
        // When showing 7 items, center is at position 3 (4th item, 0-indexed)
        const centerPosition = swiperPosition + 3; // 4th item (0-indexed: 0,1,2,3,4,5,6)

        // Always try to position so target item is at 4th position (index 3)
        let newSwiperPosition = Math.max(0, currentQuestionIndex - 3);

        // Calculate maximum position where we can still show 7 items
        const maxSwiperPosition = Math.max(0, questions.length - 7);

        // Only cap if we absolutely must (when ideal position would go beyond available items)
        // This ensures we maintain 4th position as much as possible
        if (newSwiperPosition > maxSwiperPosition && maxSwiperPosition > 0) {
          // Check where item would be if we use max position
          const itemPosAtMax = currentQuestionIndex - maxSwiperPosition;
          // If item would be beyond visible range at max, use ideal position (Swiper will handle showing available items)
          // Otherwise, use max to show as many items as possible
          if (itemPosAtMax < 7) {
            newSwiperPosition = maxSwiperPosition;
          }
          // else: keep newSwiperPosition = currentQuestionIndex - 3 to maintain 4th position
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
        // For 4 or fewer items, use original logic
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
      const slidesPerView = questions?.length > 7 ? 7 : questions?.length;

      if (slidesPerView === 7) {
        // When showing 7 items, center is at position 3 (4th item)
        const centerPosition = swiperPosition + 3;

        // Always try to position so nextIndex is at 4th position (index 3)
        let newSwiperPosition = Math.max(0, nextIndex - 3);

        // Calculate maximum position where we can still show 7 items
        const maxSwiperPosition = Math.max(0, questions.length - 7);

        // Only cap if we absolutely must (when ideal position would go beyond available items)
        if (newSwiperPosition > maxSwiperPosition && maxSwiperPosition > 0) {
          const itemPosAtMax = nextIndex - maxSwiperPosition;
          if (itemPosAtMax < 7) {
            newSwiperPosition = maxSwiperPosition;
          }
          // else: keep newSwiperPosition = nextIndex - 3 to maintain 4th position
        }

        // Swipe if next index is at or past the center position
        if (nextIndex >= centerPosition) {
          swiperRef.current.slideTo(newSwiperPosition);
          setSwiperPosition(newSwiperPosition);
        }
      } else {
        // For 4 or fewer items, use original logic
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
      const slidesPerView = questions?.length > 7 ? 7 : questions?.length;

      if (slidesPerView === 7) {
        // When showing 7 items, center is at position 3 (4th item)
        const centerPosition = swiperPosition + 3;

        // Always try to position so prevIndex is at 4th position (index 3)
        let newSwiperPosition = Math.max(0, prevIndex - 3);

        // Calculate maximum position where we can still show 7 items
        const maxSwiperPosition = Math.max(0, questions.length - 7);

        // Only cap if we absolutely must (when ideal position would go beyond available items)
        if (newSwiperPosition > maxSwiperPosition && maxSwiperPosition > 0) {
          const itemPosAtMax = prevIndex - maxSwiperPosition;
          if (itemPosAtMax < 7) {
            newSwiperPosition = maxSwiperPosition;
          }
          // else: keep newSwiperPosition = prevIndex - 3 to maintain 4th position
        }

        // Swipe if previous index is before the center position
        if (prevIndex < centerPosition) {
          swiperRef.current.slideTo(newSwiperPosition);
          setSwiperPosition(newSwiperPosition);
        }
      } else {
        // For 4 or fewer items, use original logic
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
    userAnswer?: string
  ) => {
    if (isFlagged === true && !userAnswer) {
      return "!bg-loss    ";
    }
    // Check flagged first - flagged questions should show flagged style regardless of isCorrect
    // if (isFlagged === true) {
    //   return "bg-loss text-black  ";
    // }

    // Unattempted: isCorrect is undefined OR (isCorrect is false AND isFlagged is false AND no userAnswer)
    const isUnattempted =
      isCorrect === undefined ||
      (isCorrect === false && isFlagged === false && !userAnswer);

    if (isUnattempted) {
      return " border-[#8D8D8B]  border-2  bg-background    ";
    }

    // Attempted questions (not flagged)
    // if (isCorrect === true) {
    //   return "!bg-accent3 text-black  ";
    // } else if (isCorrect === false) {
    //   return "bg-accent4 text-black  ";
    // }

    // return "bg-white border-[#8D8D8B] !text-black    ";
    return "bg-accent3 text-black";
  };

  const getConnectingLineStyles = (
    isCorrect?: boolean,
    isFlagged?: boolean,
    userAnswer?: string | null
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

    // If flagged, use loss color
    // if (isFlagged === true) {
    //   return "border-loss";
    // }
    // If attempted and correct, use accent3 (green)
    // else if (!isUnattempted && isCorrect === true) {
    //   return "border-accent3";
    // }
    // // If attempted and incorrect, use red
    // else if (!isUnattempted && isCorrect === false) {
    //   return "border-accent4";
    // }
    // Unattempted - use gray
    else {
      return "border-[#8D8D8B]  ";
    }
  };
  console.log(questions, "questions?.length");
  return (
    <div
      ref={containerRef}
      className="w-full h-full  min-w-[200px] mx-auto flex flex-col items-center gap-4 p-4"
    >
      {/* Prev Button */}
      <button
        onClick={handlePrev}
        className="w-[30px] h-[30px] bg-black flex items-center justify-center rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={getPrevAttemptedIndex() === null}
      >
        <MLPArrowRightIcon color="#fff" className="size-e -rotate-90" />
      </button>

      {/* Swiper */}
      <div
        className="relative w-full overflow-hidden   "
        style={{ height: containerHeight }}
      >
        <Swiper
          direction="vertical"
          slidesPerView={questions?.length > 7 ? 7 : questions?.length}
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
                className="relative flex flex-col justify-center items-center pt-2"
              >
                <div
                  onClick={() => {
                    if (!attempted) return; // Prevent click on unattempted
                    const slidesPerView =
                      questions?.length > 7 ? 7 : questions?.length;

                    if (slidesPerView === 7) {
                      // When showing 7 items, center clicked item at position 3 (4th position)
                      // Always try to position so clicked item is at 4th position (index 3)
                      let newSwiperPosition = Math.max(0, index - 3);

                      // Calculate maximum position where we can still show 7 items
                      const maxSwiperPosition = Math.max(
                        0,
                        questions.length - 7
                      );

                      // Only cap if we absolutely must (when ideal position would go beyond available items)
                      if (
                        newSwiperPosition > maxSwiperPosition &&
                        maxSwiperPosition > 0
                      ) {
                        const itemPosAtMax = index - maxSwiperPosition;
                        if (itemPosAtMax < 7) {
                          newSwiperPosition = maxSwiperPosition;
                        }
                        // else: keep newSwiperPosition = index - 3 to maintain 4th position
                      }

                      swiperRef.current?.slideTo(newSwiperPosition);
                      setSwiperPosition(newSwiperPosition);
                    } else {
                      // For 4 or fewer items, use original logic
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
                            question?.userAnswer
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
                  {/* {attempted && isCorrect && (
                    <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
                      <div className="w-full h-full bg-accent3 rounded-full flex items-center justify-center">
                        <MLPCheckIcon color="#000" className="size-2" />
                      </div>
                    </div>
                  )} */}
                  {/* {attempted && isInCorrect && (
                    <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
                      <div className="w-full h-full bg-accent4 rounded-full flex items-center justify-center">
                        <MLPCloseIcon
                          color="#000"
                          className="size-2 ml-[2px]"
                        />
                      </div>
                    </div>
                  )}
                  {attempted && isFlagged && (
                    <div className="absolute top-0 -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
                      <div className="w-full h-full bg-loss rounded-full flex items-center justify-center">
                        <MLPFlagIcon color="#000" className="size-[6px]" />
                      </div>
                    </div>
                  )} */}

                  {trulyAttempted ? (
                    <Typography variant="TSemibold16" className="">
                      {index + 1}
                    </Typography>
                  ) : (
                    <Typography
                      variant="TSemibold16"
                      className={isActive ? "!text-black" : "text-darkGrey"}
                    >
                      {index + 1}
                    </Typography>
                  )}
                </div>

                {nextQuestion && (
                  <div
                    className={`border-l-2 absolute left-1/2 -translate-x-1/2 border-dashed ${getConnectingLineStyles(
                      nextQuestion?.isCorrect,
                      nextQuestion?.isFlagged,
                      nextQuestion?.userAnswer
                    )}`}
                    style={{
                      height: `calc(100% - 30px)`,
                      marginTop: "4px",
                    }}
                  />
                )}
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      {/* Next Button */}
      <button
        onClick={handleNext}
        disabled={getNextAttemptedIndex() === null}
        className="w-[30px] h-[30px] bg-black flex items-center justify-center rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <MLPArrowRightIcon color="#fff" className="size-e rotate-90" />
      </button>
    </div>
  );
};

export default TestPracticeSwiper;


// "use client";
// import { Typography } from "@/components/shared/typography";
// import React, { useRef, useState, useEffect } from "react";
// import { Swiper, SwiperSlide } from "swiper/react";
// import type { Swiper as SwiperType } from "swiper";

// // Import Swiper styles
// import "swiper/css";

// // Import icons
// import {
//   MLPArrowRightIcon,
//   MLPCheckIcon,
//   MLPCloseIcon,
//   MLPFlagIcon,
// } from "@repo/ui/components/shared/icons";

// const TestPracticeSwiper = ({
//   testQuestionsArray,
//   currentQuestionIndex,
//   onQuestionIndexChange,
// }: {
//   testQuestionsArray: any;
//   currentQuestionIndex: number;
//   onQuestionIndexChange: (index: number) => void;
// }) => {
//   const swiperRef = useRef<SwiperType | null>(null);
//   const containerRef = useRef<HTMLDivElement | null>(null);
//   const [containerHeight, setContainerHeight] = useState<number>(420);
//   const [currentIndex, setCurrentIndex] = useState(currentQuestionIndex);
//   const [questions, setQuestions] = useState<any[]>(() => {
//     return (
//       testQuestionsArray?.map((q: any) => ({
//         ...q,
//       })) || []
//     );
//   });

//   // Create a dependency string that changes when any question's status changes
//   // Handle undefined/null values explicitly to ensure changes are detected
//   const questionsStatusKey =
//     testQuestionsArray
//       ?.map(
//         (q: any) =>
//           `${q._id || q.id}-${q.isCorrect ?? "undefined"}-${q.isFlagged ?? false}-${q.userAnswer || ""}`
//       )
//       .join("|") || "";

//   // Sync questions when testQuestionsArray changes or when any question's status changes
//   useEffect(() => {
//     if (testQuestionsArray && testQuestionsArray.length > 0) {
//       setQuestions(
//         testQuestionsArray.map((q: any) => ({
//           ...q,
//         }))
//       );
//     }
//   }, [testQuestionsArray, questionsStatusKey]);

//   // Measure container height dynamically
//   useEffect(() => {
//     const updateHeight = () => {
//       if (containerRef.current) {
//         const height = containerRef.current.offsetHeight;
//         // Subtract button heights and gaps (2 buttons * 30px + gap-4 * 2 = ~60px + 32px = ~92px)
//         // But we want the swiper to take the remaining space, so we calculate it properly
//         const buttonsHeight = 60; // 2 buttons * 30px
//         const gaps = 32; // gap-4 * 2 (16px * 2)
//         const padding = 32; // p-4 * 2 (16px * 2)
//         const swiperHeight = height - buttonsHeight - gaps - padding;
//         setContainerHeight(swiperHeight > 0 ? swiperHeight : 420);
//       }
//     };

//     // Initial measurement with a small delay to ensure DOM is ready
//     const timeoutId = setTimeout(updateHeight, 0);

//     // Update on window resize
//     window.addEventListener("resize", updateHeight);

//     // Use ResizeObserver for more accurate measurements
//     const resizeObserver = new ResizeObserver(updateHeight);
//     if (containerRef.current) {
//       resizeObserver.observe(containerRef.current);
//     }

//     return () => {
//       clearTimeout(timeoutId);
//       window.removeEventListener("resize", updateHeight);
//       resizeObserver.disconnect();
//     };
//   }, [questions]);

//   // Sync swiper when currentQuestionIndex changes from parent
//   useEffect(() => {
//     if (swiperRef.current && currentQuestionIndex !== currentIndex) {
//       swiperRef.current.slideTo(currentQuestionIndex);
//       setCurrentIndex(currentQuestionIndex);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentQuestionIndex]);

//   const isAttempted = (q: any) => {
//     const isFlagged = q?.isFlagged === true;
//     const isUnattempted =
//       !isFlagged &&
//       (q?.isCorrect === undefined ||
//         (q?.isCorrect === false && q?.isFlagged === false && !q?.userAnswer));
//     return !isUnattempted;
//   };

//   const getNextAttemptedIndex = () => {
//     for (let i = currentIndex + 1; i < questions.length; i++) {
//       if (isAttempted(questions[i])) return i;
//     }
//     return null;
//   };

//   const getPrevAttemptedIndex = () => {
//     for (let i = currentIndex - 1; i >= 0; i--) {
//       if (isAttempted(questions[i])) return i;
//     }
//     return null;
//   };

//   const handleNext = () => {
//     const nextIndex = getNextAttemptedIndex();
//     if (nextIndex !== null && swiperRef.current) {
//       swiperRef.current.slideTo(nextIndex);
//       setCurrentIndex(nextIndex);
//       onQuestionIndexChange(nextIndex);
//     }
//   };

//   const handlePrev = () => {
//     const prevIndex = getPrevAttemptedIndex();
//     if (prevIndex !== null && swiperRef.current) {
//       swiperRef.current.slideTo(prevIndex);
//       setCurrentIndex(prevIndex);
//       onQuestionIndexChange(prevIndex);
//     }
//   };
//   const getCircleStyles = (
//     isCorrect?: boolean,
//     isFlagged?: boolean,
//     userAnswer?: string
//   ) => {
//     if (isFlagged === true && !userAnswer) {
//       return "!bg-loss    ";
//     }

//     const isUnattempted =
//       isCorrect === undefined ||
//       (isCorrect === false && isFlagged === false && !userAnswer);

//     if (isUnattempted) {
//       return " border-[#8D8D8B]  border-2  bg-background    ";
//     }
//     return "bg-accent3 text-black";
//   };
//   // const getCircleStyles = (
//   //   isCorrect?: boolean,
//   //   isFlagged?: boolean,
//   //   userAnswer?: string
//   // ) => {
//   //   // Check flagged first - flagged questions should show flagged style regardless of isCorrect
//   //   if (isFlagged === true) {
//   //     return "bg-loss text-black  ";
//   //   }

//   //   // Unattempted: isCorrect is undefined OR (isCorrect is false AND isFlagged is false AND no userAnswer)
//   //   const isUnattempted =
//   //     isCorrect === undefined ||
//   //     (isCorrect === false && isFlagged === false && !userAnswer);

//   //   if (isUnattempted) {
//   //     return " border-[#8D8D8B]  border-2  bg-background    ";
//   //   }

//   //   // Attempted questions (not flagged)
//   //   if (isCorrect === true) {
//   //     return "!bg-accent3 text-black  ";
//   //   } else if (isCorrect === false) {
//   //     return "bg-accent4 text-black  ";
//   //   }

//   //   return "bg-white border-[#8D8D8B] !text-black    ";
//   // };
//   const getConnectingLineStyles = (
//     isCorrect?: boolean,
//     isFlagged?: boolean,
//     userAnswer?: string | null
//   ) => {
//     // Check if question is attempted
//     const isUnattempted =
//       isCorrect === undefined ||
//       (isCorrect === false && isFlagged === false && !userAnswer);
//     if (isFlagged === true && !userAnswer) {
//       return "border-loss";
//     } else if (!isUnattempted) {
//       return "border-accent3";
//     } else {
//       return "border-[#8D8D8B]  ";
//     }
//   };
//   // const getConnectingLineStyles = (
//   //   isCorrect?: boolean,
//   //   isFlagged?: boolean,
//   //   userAnswer?: string | null
//   // ) => {
//   //   // Check if question is attempted
//   //   const isUnattempted =
//   //     isCorrect === undefined ||
//   //     (isCorrect === false && isFlagged === false && !userAnswer);

//   //   // If flagged, use loss color
//   //   if (isFlagged === true) {
//   //     return "border-loss";
//   //   }
//   //   // If attempted and correct, use accent3 (green)
//   //   else if (!isUnattempted && isCorrect === true) {
//   //     return "border-accent3";
//   //   }
//   //   // If attempted and incorrect, use red
//   //   else if (!isUnattempted && isCorrect === false) {
//   //     return "border-accent4";
//   //   }
//   //   // Unattempted - use gray
//   //   else {
//   //     return "border-[#8D8D8B]  ";
//   //   }
//   // };
//   console.log(questions, "questions?.length");
//   return (
//     <div
//       ref={containerRef}
//       className="w-full h-full  max-w-[200px] mx-auto flex flex-col items-center gap-4 p-4"
//     >
//       {/* Prev Button */}
//       <button
//         onClick={handlePrev}
//         className="w-[30px] h-[30px] bg-black flex items-center justify-center rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
//         disabled={getPrevAttemptedIndex() === null}
//       >
//         <MLPArrowRightIcon color="#fff" className="size-e -rotate-90" />
//       </button>

//       {/* Swiper */}
//       <div
//         className="relative w-full overflow-hidden   "
//         style={{ height: containerHeight }}
//       >
//         <Swiper
//           direction="vertical"
//           slidesPerView={questions?.length > 7 ? 7 : questions?.length}
//           allowTouchMove={true}
//           onSwiper={(sw) => (swiperRef.current = sw)}
//           className="w-full h-full"
//         >
//           {questions.map((question, index) => {
//             const isActive = index === currentIndex;
//             const nextQuestion =
//               index < questions.length - 1 ? questions[index + 1] : null;
//             const attempted = isAttempted(question);
//             const isFlagged = question?.isFlagged === true;
//             const isCorrect = question?.isCorrect === true;
//             const isInCorrect =
//               question?.isCorrect === false &&
//               !isFlagged &&
//               question?.userAnswer;

//             return (
//               <SwiperSlide
//                 key={question?._id || question?.id}
//                 className="relative flex flex-col justify-center items-center pt-2"
//               >
//                 <div
//                   onClick={() => {
//                     if (!attempted) return; // Prevent click on unattempted
//                     swiperRef.current?.slideTo(index);
//                     setCurrentIndex(index);
//                     onQuestionIndexChange(index);
//                   }}
//                   className={`relative m-auto w-[30px] h-[30px] rounded-full flex items-center justify-center font-semibold z-10 transition-all
//                     ${
//                       isActive
//                         ? "bg-white border-2 border-black cursor-default"
//                         : getCircleStyles(
//                             question?.isCorrect,
//                             question?.isFlagged,
//                             question?.userAnswer
//                           )
//                     }
//                     ${
//                       !attempted
//                         ? "pointer-events-none cursor-not-allowed"
//                         : "cursor-pointer"
//                     }
//                   `}
//                 >
//                   {attempted && (
//                     <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
//                       <div className="w-full h-full bg-accent3 rounded-full flex items-center justify-center">
//                         <MLPCheckIcon color="#000" className="size-2" />
//                       </div>
//                     </div>
//                   )}
//                   {isFlagged && !question?.userAnswer && (
//                     <div className="absolute top-0 -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
//                       <div className="w-full h-full bg-loss rounded-full flex items-center justify-center">
//                         <MLPFlagIcon color="#000" className="size-[6px]" />
//                       </div>
//                     </div>
//                   )}
//                   {isFlagged && question?.userAnswer && (
//                     <>
//                       <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
//                         <div className="w-full h-full bg-accent3 rounded-full flex items-center justify-center">
//                           <MLPCheckIcon color="#000" className="size-2" />
//                         </div>
//                       </div>
//                       <div className="absolute top-[2px] -left-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
//                         <div className="w-full h-full bg-loss rounded-full flex items-center justify-center">
//                           <MLPFlagIcon color="#000" className="size-[6px]" />
//                         </div>
//                       </div>
//                     </>
//                   )}
//                   {/* {attempted && isCorrect && (
//                     <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
//                       <div className="w-full h-full bg-accent3 rounded-full flex items-center justify-center">
//                         <MLPCheckIcon color="#000" className="size-2" />
//                       </div>
//                     </div>
//                   )}
//                   {attempted && isInCorrect && (
//                     <div className="absolute top-[2px] -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
//                       <div className="w-full h-full bg-accent4 rounded-full flex items-center justify-center">
//                         <MLPCloseIcon
//                           color="#000"
//                           className="size-2 ml-[2px]"
//                         />
//                       </div>
//                     </div>
//                   )}
//                   {attempted && isFlagged && (
//                     <div className="absolute top-0 -right-[10px] w-4 h-4 bg-white rounded-full p-[2px]">
//                       <div className="w-full h-full bg-loss rounded-full flex items-center justify-center">
//                         <MLPFlagIcon color="#000" className="size-[6px]" />
//                       </div>
//                     </div>
//                   )} */}

//                   {attempted ? (
//                     <Typography variant="TSemibold16" className="">
//                       {index + 1}
//                     </Typography>
//                   ) : (
//                     <Typography
//                       variant="TSemibold16"
//                       className={isActive ? "!text-black" : "text-darkGrey"}
//                     >
//                       {index + 1}
//                     </Typography>
//                   )}
//                 </div>

//                 {nextQuestion && (
//                   <div
//                     className={`border-l-2 absolute left-1/2 -translate-x-1/2 border-dashed ${getConnectingLineStyles(
//                       nextQuestion?.isCorrect,
//                       nextQuestion?.isFlagged,
//                       nextQuestion?.userAnswer
//                     )}`}
//                     style={{
//                       height: `calc(100% - 30px)`,
//                       marginTop: "4px",
//                     }}
//                   />
//                 )}
//               </SwiperSlide>
//             );
//           })}
//         </Swiper>
//       </div>

//       {/* Next Button */}
//       <button
//         onClick={handleNext}
//         disabled={getNextAttemptedIndex() === null}
//         className="w-[30px] h-[30px] bg-black flex items-center justify-center rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
//       >
//         <MLPArrowRightIcon color="#fff" className="size-e rotate-90" />
//       </button>
//     </div>
//   );
// };

// export default TestPracticeSwiper;
