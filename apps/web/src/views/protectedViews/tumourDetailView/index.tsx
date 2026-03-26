"use client";
import React, { useState, useEffect, useRef } from "react";
import DetailPageNavbar from "../../../../../../packages/ui/src/components/shared/dashboardLayout/detailPageNavbar";
import { useParams, useSearchParams, usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import TumourFlipCard from "./tumourflipCard";
import TumourResultView from "./tumourResultView";
import { useTumourPracticeSession } from "../../../lib/hooks/useTumours";
import { Typography } from "@/components/shared/typography";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPFullFlagIcon,
} from "@/components/shared/icons";
import MicroReportSection from "../../../components/shared/microReportSection";
import { useDispatch } from "react-redux";
import { clearTumourPracticeSession } from "../../../lib/store/slices/tumoursSlice";
import SplashLoader from "@/components/shared/splashLoader";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useACL } from "../../../lib/hooks/useACL";
import { Button } from "@/components/ui/button";
import { BarChart3 } from "lucide-react";
import TestPracticeSwiper from "../testDetailView/testPracticeSwiper";
import HorizontalTimelineSwiper from "../examDetailView/swiper";

const TumourDetailView = () => {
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
  const [isMicroReportCollapsed, setIsMicroReportCollapsed] =
    useState<boolean>(false);

  // Track which question IDs have been submitted successfully
  const [submittedQuestionIds, setSubmittedQuestionIds] = useState<Set<string>>(
    new Set()
  );
  const dispatch = useDispatch();
  const pathname = usePathname();
  const prevPathnameRef = useRef<string>("");
  const prevTopicIdRef = useRef<string>("");
  const hasSyncedPageRef = useRef<boolean>(false);

  console.log(slug, "@slug");
  const {
    tumourPracticeSessionArray,
    isLoading,
    handleSubmitTumourQuestionAnswer,
    microReport,
    initialPage,
  } = useTumourPracticeSession(topicId, currentPage);

  // Sync currentPage with initialPage from Redux when data first loads
  // This ensures we show the first unattempted question on page load/refresh
  useEffect(() => {
    if (
      initialPage !== undefined &&
      initialPage !== null &&
      !isLoading &&
      tumourPracticeSessionArray &&
      tumourPracticeSessionArray.length > 0 &&
      !hasSyncedPageRef.current
    ) {
      // Only sync once per topicId/data load
      setCurrentPage(initialPage);
      hasSyncedPageRef.current = true;
    }
  }, [initialPage, isLoading, tumourPracticeSessionArray?.length]);

  // Clear Redux array when navigating away from single tumour route
  useEffect(() => {
    const isSingleTumourRoute =
      pathname?.includes("/tumours/") && pathname !== "/tumours";
    const wasSingleTumourRoute =
      prevPathnameRef.current?.includes("/tumours/") &&
      prevPathnameRef.current !== "/tumours";
    const topicIdChanged =
      prevTopicIdRef.current &&
      prevTopicIdRef.current !== topicId &&
      prevTopicIdRef.current !== "";
    const topicIdCleared = prevTopicIdRef.current && !topicId;
    const pathnameChangedAway = wasSingleTumourRoute && !isSingleTumourRoute;
    const comingBackToRoute =
      !wasSingleTumourRoute && isSingleTumourRoute && prevTopicIdRef.current;

    // Clear Redux if:
    // 1. Navigating away from single tumour route
    // 2. topicId changed (navigating to different tumour)
    // 3. topicId cleared (navigating away)
    // 4. Coming back to route (pathname changed from non-single-tumour to single-tumour)
    if (
      pathnameChangedAway ||
      topicIdChanged ||
      topicIdCleared ||
      comingBackToRoute
    ) {
      dispatch(clearTumourPracticeSession());
      setCurrentPage(0);
      setProcessing(false);
      setSubmittedQuestionIds(new Set());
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
      dispatch(clearTumourPracticeSession());
    };
  }, [pathname, topicId, dispatch]);

  const breadCrumbOptions = [
    {
      label: "Home",
      href: "/dashboard",
    },
    {
      label: "Tumours",
      href: "/tumours",
    },
    {
      label: `${name} Cancers`,
      href: `/tumours/${topicId}?slug=${slug}`,
    },
  ];
  console.log(tumourPracticeSessionArray, "@tumourPracticeSessionArray");

  const nextHandler = async (id: string) => {
    console.log(id, "@id");
    const nextPageIndex = currentPage + 1;

    // Check if data already exists in Redux array for next page
    if (
      tumourPracticeSessionArray &&
      nextPageIndex < tumourPracticeSessionArray.length
    ) {
      // Data exists in Redux, just increment counter (no API call)
      console.log("Using cached data from Redux for page", nextPageIndex);
      setCurrentPage(nextPageIndex);
    } else {
      // Data doesn't exist, increment counter which will trigger API call in hook
      // Hook will check for duplicates and recursively call API until unique question found
      setCurrentPage(nextPageIndex);
    }
  };

  const previousHandler = (id: string) => {
    // Go back 1 step using cached data from Redux (no API call, no removing items)
    // Keep all data in Redux array so user can navigate back and forth
    if (
      currentPage > 0 &&
      tumourPracticeSessionArray &&
      tumourPracticeSessionArray.length > 0
    ) {
      console.log("Going back to page", currentPage - 1, "using cached data");
      setCurrentPage(currentPage - 1);
    }
  };

  // Check if we have valid data for current page
  const hasValidData =
    tumourPracticeSessionArray &&
    tumourPracticeSessionArray.length > 0 &&
    currentPage >= 0 &&
    currentPage < tumourPracticeSessionArray.length;

  // Use microReport from Redux (comes from API response)
  const correctCount = microReport?.correctAnswers || 0;
  const incorrectCount = microReport?.incorrectAnswers || 0;
  const flaggedCount = microReport?.flagged || 0;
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
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      console.log(payload, "payload");
      ToastController.success(
        payload ||
          "Your answer for the tumour question was submitted successfully."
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
    handleSubmitTumourQuestionAnswer(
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
          // Mark question as submitted after successful callback
          if (status === CALLBACK_STATUS.SUCCESS) {
            setSubmittedQuestionIds((prev) => new Set(prev).add(questionId));
          }
        }
      }
    );
  };

  // Check if current card's answer has been submitted
  const currentQuestionId =
    tumourPracticeSessionArray?.[currentPage]?.question?._id ||
    tumourPracticeSessionArray?.[currentPage]?.question?.id;
  const isAnswerSubmitted = currentQuestionId
    ? submittedQuestionIds.has(currentQuestionId)
    : false;

  console.log(isAnswerSubmitted, "@isAnswerSubmitted");
  console.log(submittedQuestionIds, "@submittedQuestionIds");
  return (
    <div>
      <DetailPageNavbar
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        title={`${name} Tumour`}
        options={breadCrumbOptions}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
      {isLoading ? (
        <SplashLoader isOval={true} />
      ) : hasValidData ? (
        <div className="  2xl:px-[50px]   px-4 sm:px-[30px] mt-5 pb-20 w-full  ">
          {showResult ? (
            <div className="w-full mt-5 max-w-[1580px] mx-auto">
              <TumourResultView
                questions={tumourPracticeSessionArray}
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
            <div className="w-full mt-5 max-w-[1580px] mx-auto items-start flex lg:flex-row flex-col gap-5">
              <div className="flex-1 lg:order-1 order-2 flex flex-col gap-5 w-full">
                <div className="hidden sm:flex items-stretch min-h-[558px] relative w-full">
                  <div className="rounded-tl-[24px] rounded-bl-[24px] border-y-2 border-l-2 border-primary w-[50px] sm:w-[94px] flex items-center justify-center py-[20px]">
                    <TestPracticeSwiper
                      testQuestionsArray={tumourPracticeSessionArray}
                      currentQuestionIndex={currentPage}
                      onQuestionIndexChange={setCurrentPage}
                      isClickableAll={true}
                    />
                  </div>
                  <div className="flex-1 bg-card p-[30px] rounded-tr-[24px] rounded-br-[24px] w-full">
                    <TumourFlipCard
                      data={tumourPracticeSessionArray}
                      goToNextCardHandler={nextHandler}
                      goToPreviousCardHandler={previousHandler}
                      currentCardIndex={currentPage}
                      submitSession={submitSession}
                      processing={processing}
                      isAnswerSubmitted={isAnswerSubmitted}
                    />
                  </div>
                </div>

                <div className="flex sm:hidden flex-col items-stretch min-h-[558px] w-full">
                  <div className="rounded-tl-[24px] h-[70px] rounded-tr-[24px] border-x-2 border-t-2 border-r-2 border-primary w-full flex items-center justify-center py-[20px]">
                    <HorizontalTimelineSwiper
                      testQuestionsArray={tumourPracticeSessionArray}
                      currentQuestionIndex={currentPage}
                      onQuestionIndexChange={setCurrentPage}
                      isClickableAll={true}
                    />
                  </div>
                  <div className="bg-card px-4 sm:px-[30px] py-[30px] rounded-bl-[24px] rounded-br-[24px] w-full">
                    <TumourFlipCard
                      data={tumourPracticeSessionArray}
                      goToNextCardHandler={nextHandler}
                      goToPreviousCardHandler={previousHandler}
                      currentCardIndex={currentPage}
                      submitSession={submitSession}
                      processing={processing}
                      isAnswerSubmitted={isAnswerSubmitted}
                    />
                  </div>
                </div>
              </div>

              <div className="lg:order-2 order-1 lg:sticky top-[100px] lg:w-auto w-full flex flex-col gap-3">
                <Button
                  onClick={() => setShowResult(!showResult)}
                  className={`${
                    isMicroReportCollapsed ? "w-auto !min-w-[65px]  " : "w-full"
                  }   bg-black !h-10 hover:bg-black/90 text-white transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-xl rounded-[24px] font-medium`}
                  size="sm"
                >
                  {isMicroReportCollapsed ? (
                    <BarChart3 className="w-5 h-5" />
                  ) : (
                    <span className="transition-all duration-300 mt-1">
                      {showResult
                        ? "Show Practice Content"
                        : "See Practice Result"}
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
                      count: correctCount || 0,
                      iconBgColor: "bg-[#C5D786]",
                    },
                    {
                      icon: <MLPCloseIcon className="" />,
                      label: "Wrong Questions",
                      count: incorrectCount || 0,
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
        </div>
      ) : !tumourPracticeSessionArray ||
        (tumourPracticeSessionArray.length === 0 && currentPage === 0) ? (
        <div
          className="flex items-center w-full justify-center 
        min-h-[calc(100vh-220px)]"
        >
          <Typography
            variant="TSemibold18"
            className=" !font-acorn "
          >{`No question found for this "${name}" tumour`}</Typography>
        </div>
      ) : (
        <SplashLoader isOval={true} />
      )}
    </div>
  );
};

export default TumourDetailView;
