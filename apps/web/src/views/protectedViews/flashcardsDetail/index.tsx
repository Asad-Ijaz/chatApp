"use client";
import React, { useState, useMemo, useEffect, useRef } from "react";
import DetailPageNavbar from "@repo/ui/components/shared/dashboardLayout/detailPageNavbar";
import { useParams, useSearchParams, usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { Oval } from "react-loader-spinner";
import { Typography } from "@/components/shared/typography";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import { useSingleFlashcard } from "../../../lib/hooks/useFlashcards";
import FlipFlashCard from "./flashcard";
import FlashcardResultView from "./flashcardResultView";
import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPFullFlagIcon,
} from "@/components/shared/icons";
import { useDispatch } from "react-redux";
import { clearSingleFlashcard } from "../../../lib/store/slices/flashCardSlice";
import SplashLoader from "@/components/shared/splashLoader";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useACL } from "../../../lib/hooks/useACL";
import MicroReportSection from "../../../components/shared/microReportSection";
import { Button } from "@/components/ui/button";
import { BarChart3 } from "lucide-react";
import HorizontalTimelineSwiper from "../examDetailView/swiper";
import TestPracticeSwiper from "../testDetailView/testPracticeSwiper";
import FlashcardPreview from "./flashcardPreview";

const FlashCardDetailView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
  const params = useParams();
  const slug = useSearchParams().get("slug") as string;
  const name = useSearchParams().get("name") as string;
  const topicId = params?.topic as string;
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [processing, setProcessing] = useState<string | false>(false);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [isFlashcardStarted, setIsFlashcardStarted] = useState<boolean>(false);
  const [isMicroReportCollapsed, setIsMicroReportCollapsed] =
    useState<boolean>(false);
  const dispatch = useDispatch();
  const pathname = usePathname();
  const prevPathnameRef = useRef<string>("");
  const prevTopicIdRef = useRef<string>("");

  const {
    handleSubmitFlashcardQuestionAnswer,
    isLoading,
    singleFlashcardArray,
    microReport,
    initialPage,
  } = useSingleFlashcard(topicId, currentPage);

  const hasSyncedPageRef = useRef<boolean>(false);

  // Sync currentPage with initialPage from Redux when data first loads
  // This ensures we show the first unattempted question on page load/refresh
  useEffect(() => {
    if (
      initialPage !== undefined &&
      initialPage !== null &&
      !isLoading &&
      singleFlashcardArray &&
      singleFlashcardArray.length > 0 &&
      !hasSyncedPageRef.current
    ) {
      // Only sync once per topicId/data load
      setCurrentPage(initialPage);
      hasSyncedPageRef.current = true;
    }
  }, [initialPage, isLoading, singleFlashcardArray?.length]);

  // Clear Redux array when navigating away from single flashcard route
  useEffect(() => {
    const isSingleFlashcardRoute =
      pathname?.includes("/flash-cards/") && pathname !== "/flash-cards";
    const wasSingleFlashcardRoute =
      prevPathnameRef.current?.includes("/flash-cards/") &&
      prevPathnameRef.current !== "/flash-cards";
    const topicIdChanged =
      prevTopicIdRef.current &&
      prevTopicIdRef.current !== topicId &&
      prevTopicIdRef.current !== "";
    const topicIdCleared = prevTopicIdRef.current && !topicId;
    const pathnameChangedAway =
      wasSingleFlashcardRoute && !isSingleFlashcardRoute;
    const comingBackToRoute =
      !wasSingleFlashcardRoute &&
      isSingleFlashcardRoute &&
      prevTopicIdRef.current;

    // Clear Redux if:
    // 1. Navigating away from single flashcard route
    // 2. topicId changed (navigating to different flashcard)
    // 3. topicId cleared (navigating away)
    // 4. Coming back to route (pathname changed from non-single-flashcard to single-flashcard)
    if (
      pathnameChangedAway ||
      topicIdChanged ||
      topicIdCleared ||
      comingBackToRoute
    ) {
      dispatch(clearSingleFlashcard());
      setCurrentPage(0);
      setProcessing(false);
      hasSyncedPageRef.current = false; // Reset sync flag when navigating
    }

    // Reset sync flag when topicId changes
    if (topicIdChanged && topicId) {
      hasSyncedPageRef.current = false;
    }

    prevPathnameRef.current = pathname || "";
    prevTopicIdRef.current = topicId || "";

    // Cleanup: always clear Redux when component unmounts (navigating away)
    return () => {
      dispatch(clearSingleFlashcard());
    };
  }, [pathname, topicId, dispatch]);

  const breadCrumbOptions = [
    {
      label: "Home",
      href: "/dashboard",
    },
    {
      label: "Flashcards",
      href: "/flash-cards",
    },
    {
      label: `${name} Flashcard`,
      href: `/flash-cards/${topicId}?slug=${slug}&name=${name}`,
    },
  ];
  console.log(singleFlashcardArray, "@singleFlashcardArray");

  const nextHandler = async (id: string) => {
    const nextPageIndex = currentPage + 1;

    // Check if data already exists in Redux array for next page
    if (singleFlashcardArray && nextPageIndex < singleFlashcardArray.length) {
      // Data exists in Redux, just increment counter (no API call)
      console.log("Using cached data from Redux for page", nextPageIndex);
      setCurrentPage(nextPageIndex);
    } else {
      // Data doesn't exist, prevent going beyond array
      console.log("No more questions available");
      return;
    }
  };

  const previousHandler = (id: string) => {
    // Go back 1 step using cached data from Redux (no API call, no removing items)
    // Keep all data in Redux array so user can navigate back and forth
    if (
      currentPage > 0 &&
      singleFlashcardArray &&
      singleFlashcardArray.length > 0
    ) {
      console.log("Going back to page", currentPage - 1, "using cached data");
      setCurrentPage(currentPage - 1);
    }
  };

  // Check if we have valid data for current page
  const hasValidData =
    singleFlashcardArray &&
    singleFlashcardArray.length > 0 &&
    currentPage >= 0 &&
    currentPage < singleFlashcardArray.length;

  // Use microReport from Redux (comes from API response)
  const iKnowCount = microReport?.correctAnswers || 0;
  const stillLearningCount = microReport?.incorrectAnswers || 0;
  const flaggedCount = microReport?.flagged || 0;

  const functionCallBack: Record<
    string,
    (payload?: any, buttonType?: string) => void
  > = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.success(
        payload ||
          "Your answer for the flashcard question was submitted successfully.",
      );
      setProcessing(false);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.error(payload || "Login failed.");
      setProcessing(false);
    },
  };
  const submitSession = (id: string, userAnswer: string | boolean) => {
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
    handleSubmitFlashcardQuestionAnswer(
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

  return (
    <>
      <DetailPageNavbar
        title={`${name} FlashCard`}
        options={breadCrumbOptions}
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
      {isLoading ? (
        <div className="flex items-center w-full justify-center min-h-[calc(100vh-220px)]">
          <Oval
            visible={true}
            height="60"
            width="60"
            secondaryColor="#000000 "
            color="#FEB5DF "
            ariaLabel="oval-loading"
            wrapperStyle={{}}
            wrapperClass=""
          />
        </div>
      ) : hasValidData ? (
        <div className="    2xl:px-[50px]   px-4 sm:px-[30px]  md:mb-5 mb-0">
          {showResult ? (
            <div className="w-full mt-5 max-w-[1580px] mx-auto">
              <FlashcardResultView
                questions={singleFlashcardArray}
                microReport={
                  microReport || {
                    correctAnswers: 0,
                    incorrectAnswers: 0,
                    flagged: 0,
                  }
                }
                isLoading={isLoading}
                onBack={() => setShowResult(false)}
              />
            </div>
          ) : (
            <>
              {!isFlashcardStarted ? (
                <div className="w-full mt-5 max-w-[1580px] mx-auto flex flex-col gap-4">
                  <div className="flex sm:flex-row flex-col gap-3 justify-between items-center">
                    <Typography variant="TSemibold20" className=" !font-acorn self-start sm:self-center  ">
                      Flashcard Preview
                    </Typography>
                    <Button
                      onClick={() => setIsFlashcardStarted(true)}
                      className="bg-black self-end !h-10 hover:bg-black/90 text-white transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-xl rounded-[24px] font-medium"
                      size="sm"
                    >
                      <span className="transition-all duration-300 mt-1">
                        Start Flashcard Practice
                      </span>
                    </Button>
                  </div>
                  <FlashcardPreview questions={singleFlashcardArray} />
                </div>
              ) : (
                <div className="w-full mt-5 max-w-[1580px] mx-auto items-start flex lg:flex-row flex-col gap-5">
                  <div className="flex-1 lg:order-1 order-2 flex flex-col gap-5 w-full">
                    <div className="hidden sm:flex items-stretch min-h-[518px] relative w-full">
                      <div className="rounded-[24px]  bg-card mr-5 w-[50px] sm:w-[94px] flex items-center justify-center py-[20px]">
                        <TestPracticeSwiper
                          testQuestionsArray={singleFlashcardArray}
                          currentQuestionIndex={currentPage}
                          onQuestionIndexChange={setCurrentPage}
                          isClickableAll={true}
                        />
                      </div>
                      <div className="flex-1  px-[30px] rounded-tr-[24px] rounded-br-[24px] w-full">
                        <FlipFlashCard
                          data={singleFlashcardArray}
                          goToNextCardHandler={nextHandler}
                          goToPreviousCardHandler={previousHandler}
                          currentCardIndex={currentPage}
                          submitSession={submitSession}
                          processingButton={processing}
                          stillLearningCount={stillLearningCount}
                          iKnowCount={iKnowCount}
                        />
                      </div>
                    </div>

                    <div className="flex sm:hidden flex-col items-stretch min-h-[558px] w-full">
                      <div className="rounded-tl-[24px] h-[70px] rounded-tr-[24px] border-x-2 border-t-2 border-r-2 border-primary w-full flex items-center justify-center py-[20px]">
                        <HorizontalTimelineSwiper
                          testQuestionsArray={singleFlashcardArray}
                          currentQuestionIndex={currentPage}
                          onQuestionIndexChange={setCurrentPage}
                          isClickableAll={true}
                        />
                      </div>
                      <div className="bg-card px-4 sm:px-[30px] py-[30px] rounded-bl-[24px] rounded-br-[24px] w-full">
                        <FlipFlashCard
                          data={singleFlashcardArray}
                          goToNextCardHandler={nextHandler}
                          goToPreviousCardHandler={previousHandler}
                          currentCardIndex={currentPage}
                          submitSession={submitSession}
                          processingButton={processing}
                          stillLearningCount={stillLearningCount}
                          iKnowCount={iKnowCount}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="lg:order-2   order-1 lg:sticky top-[85px] lg:w-auto w-full flex flex-col gap-3">
                    <Button
                      onClick={() => setShowResult(!showResult)}
                      className={`${
                        isMicroReportCollapsed
                          ? "w-auto !min-w-[65px] "
                          : "w-full"
                      } bg-black !h-10 hover:bg-black/90 text-white transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-xl rounded-[24px] font-medium`}
                      size="sm"
                    >
                      {isMicroReportCollapsed ? (
                        <BarChart3 className="w-5 h-5" />
                      ) : (
                        <span className="transition-all duration-300 mt-1">
                          See Practice Result
                        </span>
                      )}
                    </Button>
                    <MicroReportSection
                      title="Micro Report"
                      onCollapsedChange={setIsMicroReportCollapsed}
                      stats={[
                        {
                          icon: <MLPCheckIcon className="" />,
                          label: "Correct Questions",
                          count: iKnowCount || 0,
                          iconBgColor: "bg-[#C5D786]",
                        },
                        {
                          icon: <MLPCloseIcon className="" />,
                          label: "Wrong Questions",
                          count: stillLearningCount || 0,
                          iconBgColor: "bg-card",
                        },
                        {
                          icon: <MLPFullFlagIcon className="" />,
                          label: "Flagged Questions",
                          count: flaggedCount || 0,
                          iconBgColor: "bg-loss",
                        },
                      ]}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : !singleFlashcardArray ||
        (singleFlashcardArray.length === 0 && currentPage === 0) ? (
        <div
          className="flex items-center w-full justify-center 
        min-h-[calc(100vh-220px)]"
        >
          <Typography
            variant="TSemibold18"
            className=" !font-acorn "
          >{`No question found for this "${name}" flashcard`}</Typography>
        </div>
      ) : (
        <SplashLoader isOval={true} />
      )}
    </>
  );
};

export default FlashCardDetailView;
