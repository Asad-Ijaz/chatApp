"use client";
import StatCard from "@/components/shared/statCard";
import React, { useEffect, useState } from "react";
import {
  MLPcorrectIcon,
  MLPFlaggedIcon,
  MLPHeartIcon,
  MLPIncorrectIcon,
  MLPStarCompressedIcon,
  MLPLineTiltIcon,
  MLPQuestionIcon,
  MLPStarIcon,
  MLPExamModeIcon,
  MLPTumourModeIcon,
  MLPFlashcardsModeIcon,
  MLPTestsIcon,
  MLPFlashcardsModeTiltIcon,
  MLPTumourModeTiltIcon,
  MLPExamModeTiltIcon,
} from "@repo/ui/components/shared/icons";
import MenuLinkCard from "@/components/shared/menuLinkCard";
import { Typography } from "@/components/shared/typography";
import TestCard from "@repo/ui/components/shared/testCard";
import DashboardNavbarV1 from "@repo/ui/components/shared/dashboardLayout/dashboardNavbarV1";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import {
  useDashboardOngoingSesstions,
  useDashboardStats,
} from "../../../lib/hooks/useDashboard";
import TestCardSkelton from "../../../components/shared/skeletons/testCardSkelton";
import { Button } from "@/components/ui/button";
import { ChevronRight, RotateCw } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import { useQueryParams } from "@repo/ui/lib/helperFunction";
import { useAuth } from "../../../lib/hooks/authHook";
import { useACL } from "../../../lib/hooks/useACL";
import StatCardSkeleton from "@/components/shared/skeletons/statCardSkeleton";
import TopicsModeCardSkeleton from "@repo/ui/components/shared/skeletons/topicsModeCardSkeleton1";
import { useRouteGuardContext } from "../../../contexts/RouteGuardContext";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
import StartTourButton from "../../../components/shared/tour/StartTourButton";
const DashboardView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const {
    stats,
    isLoading: statsLoading,
    resetDashboardProgress,
  } = useDashboardStats({});
  const { user } = useAuth();
  const { isSubscriptionActive, canAccessRoute } = useACL();
  const { onBlockedRoute } = useRouteGuardContext();
  const {
    ongoingTests,
    ongoingExams,
    isLoading: ongoingSessionsLoading,
    deleteTestHandler,
  } = useDashboardOngoingSesstions({});

  const [processing, setProcessing] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    itemId: string | null;
    itemType: "test" | "exam" | null;
    sessionTitle: string | null;
  }>({
    isOpen: false,
    itemId: null,
    itemType: null,
    sessionTitle: null,
  });
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const { params, deleteParams } = useQueryParams();
  const status = params?.get("status");
  useEffect(() => {
    if (status === "success") {
      ToastController.success("Plan purchased successfully.");
    } else if (status === "cancelled") {
      ToastController.error("Plan purchase failed.");
    }
    deleteParams(["status", "session_id"]);
  }, [status]);

  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (data: any) => {
      console.log("data", data);
      ToastController.success("Test remove successfully.");
      setProcessing(false);
      handleCloseDeleteModal();
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
      setProcessing(false);
    },
  };

  const deleteTest = (id: string) => {
    deleteTestHandler(id, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  const handleOpenDeleteModal = (id: string, sessionTitle: string) => {
    // Determine type for title - check if it's a test or exam based on the context
    // We'll infer from the title or use a default
    const type = sessionTitle.toLowerCase().includes("test") ? "test" : "exam";
    setDeleteModal({
      isOpen: true,
      itemId: id,
      itemType: type,
      sessionTitle: sessionTitle,
    });
  };

  const handleCloseDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      itemId: null,
      itemType: null,
      sessionTitle: null,
    });
  };

  const handleConfirmDelete = () => {
    if (deleteModal.itemId) {
      deleteTest(deleteModal.itemId);
      // Don't close modal here - it will close on success via callback
    }
  };

  const handleResetClick = () => {
    setShowResetModal(true);
  };

  const handleCloseResetModal = () => {
    setShowResetModal(false);
  };

  const resetCallback: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setIsResetting(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (data: any) => {
      console.log("data", data);
      ToastController.success(data || "Dashboard progress reset successfully.");
      setIsResetting(false);
      handleCloseResetModal();
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload || "Failed to reset dashboard progress.");
      setIsResetting(false);
    },
  };

  const handleConfirmReset = () => {
    resetDashboardProgress((status: string, data?: any) => {
      const callback = resetCallback[status];
      callback && callback(data);
    });
  };

  console.log(stats, ongoingTests, ongoingExams, "stats");
  const statCards = [
    {
      title: "Questions Answered",
      stat: stats?.totalUserQuestions || 0,
      topLeftIcon: <MLPQuestionIcon className="2xl:size-6 size-5" />,
      bottomRightIcon: <MLPStarIcon className="2xl:size-6 size-5" />,
      bgColor: "#C5D786",
    },
    {
      title: "Correct Answers",
      stat: stats?.totalCorrectAnswers || 0,
      topLeftIcon: <MLPcorrectIcon className="2xl:size-6 size-5" />,
      bottomRightIcon: <MLPHeartIcon className="2xl:size-6 size-5" />,
      bgColor: "#FEB5DF",
    },
    {
      title: "Incorrect Answers",
      stat: stats?.totalIncorrectAnswers || 0,
      topLeftIcon: <MLPIncorrectIcon className="2xl:size-6 size-5" />,
      bottomRightIcon: <MLPLineTiltIcon className="2xl:size-6 size-5" />,
      bgColor: "#FFBEBE",
    },
    {
      title: "Flagged Questions",
      stat: stats?.totalFlaggedQuestions || 0,
      topLeftIcon: <MLPFlaggedIcon className="2xl:size-6 size-5" />,
      bottomRightIcon: <MLPStarCompressedIcon className="2xl:size-6 size-5" />,
      bgColor: "#F5D867",
    },
  ];

  const menuLinCardData = [
    {
      title: "Flashcards",
      stat: stats?.totalFlashCardsReviewed || 0,
      reviewTitle: "Flashcards Reviewed",
      leftIcon: <MLPFlashcardsModeIcon className="size-8" />,
      bgColor: "#C5D786",
      link: "/flash-cards",
      bottomRightIcon: (
        <MLPFlashcardsModeTiltIcon className="2xl:size-6 size-5" />
      ),
    },
    {
      title: "Tumour Mode",
      reviewTitle: "Questions Answered",
      stat: stats?.totalTumorQuestionsAnswered || 0,
      leftIcon: <MLPTumourModeIcon className="size-8" />,
      bgColor: "#FEB5DF",
      link: "/tumours",
      bottomRightIcon: <MLPTumourModeTiltIcon className="2xl:size-6 size-5" />,
    },
    {
      title: "Test Mode",
      reviewTitle: "Number of Tests Done",
      stat: stats?.totalTestsCompleted || 0,
      leftIcon: (
        <MLPTestsIcon color="#000" className="size-8   !stroke-black" />
      ),
      bgColor: "#B7CBEA",
      link: "/tests",
      bottomRightIcon: (
        <MLPTestsIcon
          color="#000/15"
          className="2xl:!size-9 !size-10 text-black !stroke-grey"
        />
      ),
    },
    {
      title: "Exam Mode",
      reviewTitle: "Number of Exams Conducted",
      stat: stats?.totalExamsCompleted || 0,
      leftIcon: <MLPExamModeIcon className="size-8" />,
      bgColor: "#F5D867",
      link: "/exams",
      bottomRightIcon: <MLPExamModeTiltIcon className="2xl:size-6 size-5" />,
    },
  ];

  return (
    <>
      <DashboardNavbarV1
        title={`Hey ${user?.name}!`}
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
        // renderTourButton={<StartTourButton />}
      />
      <div className="pb-5 flex flex-col 2xl:gap-10 lg:gap-8 gap-6 2xl:px-[50px] md:px-[30px] px-4">
        {/* <div className="pb-5 flex flex-col 2xl:gap-10 lg:gap-8 gap-6 2xl:px-[50px] md:px-[30px] px-4"> */}
        {statsLoading ? (
          <div className="grid lg:grid-cols-4  md:grid-cols-3 grid-cols-2  gap-[10px]  md:gap-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <StatCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div
            className="flex flex-col   2xl:gap-5 gap-4 "
            data-tour-id="dashboard-stat-cards"
          >
            <div className="flex sm:flex-row flex-col sm:items-center justify-between gap-5">
              <div className="flex flex-col gap-1 sm:order-1 order-2">
                <Typography
                  variant="TSemibold24"
                  className="!text-2xl !font-acorn "
                >
                  Tumour Mode Stats:
                </Typography>
                <Typography variant="TMedium18" className="   text-darkGrey ">
                  An overview of user activity in Tumour Mode.
                </Typography>
              </div>
              <Button
                onClick={handleResetClick}
                data-tour-id="dashboard-reset-btn"
                className="sm:order-2 !h-12 ml-auto !max-w-max !min-w-max order-1 flex items-center gap-[12px] text-black bg-black/10 hover:bg-black/5 transition-colors border-transparent hover:border-transparent"
              >
                <RotateCw
                  className={`w-5 h-5 text-black ${isResetting ? "animate-spin" : ""} `}
                />{" "}
                Reset Dashboard
              </Button>
            </div>
            <div className="grid xl:grid-cols-4  lg:grid-cols-3 grid-cols-2  gap-[10px]  md:gap-5">
              {statCards?.map((item, index) => {
                return (
                  <StatCard
                    key={index}
                    bgColor={item.bgColor}
                    title={item.title}
                    stat={item.stat}
                    topLeftIcon={item.topLeftIcon}
                    bottomRightIcon={item.bottomRightIcon}
                    onClick={() => {
                      router.push("/dashboard/flagged-questions");
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
        <div
          className="flex flex-col   2xl:gap-5 gap-4 "
          data-tour-id="dashboard-learn-section"
        >
          <Typography variant="TSemibold24" className="!text-2xl !font-acorn ">
            Let’s Learn
          </Typography>
          {statsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4  md:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TopicsModeCardSkeleton key={index} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4  md:gap-5">
              {menuLinCardData?.map((item, index) => {
                return (
                  <MenuLinkCard
                    key={index}
                    data={item}
                    onBlockedRoute={onBlockedRoute}
                    checkAccessBeforeNavigate={canAccessRoute}
                  />
                );
              })}
            </div>
          )}
        </div>
        {/* Ongoing Tests Section */}
        <div
          className="flex flex-col w-full  2xl:gap-5 gap-4 "
          data-tour-id="dashboard-ongoing-tests"
        >
          <div className="flex items-center justify-between">
            <Typography
              variant="TSemibold24"
              className="!text-2xl !font-acorn "
            >
              Ongoing Tests{" "}
            </Typography>
            {!ongoingSessionsLoading && (
              <Button
                onClick={() => {
                  if (canAccessRoute("/ongoing-tests")) {
                    router.push("/ongoing-tests");
                  } else {
                    onBlockedRoute("/ongoing-tests");
                  }
                }}
                variant="default"
                size="icon"
                className="!h-[37px] !text-sm"
                disabled={!ongoingTests || ongoingTests.length === 0}
              >
                <span className="pt-[4px] ">See All</span>
                <ChevronRight className="h-5 w-5 shrink-0 transition-transform duration-200" />
              </Button>
            )}
          </div>
          {ongoingSessionsLoading ? (
            <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]  gap-4  2xl:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TestCardSkelton key={index} />
              ))}
            </div>
          ) : ongoingTests?.length > 0 ? (
            <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]  gap-4  2xl:gap-5">
              {ongoingTests?.slice(0, 4)?.map((item: any, index: number) => {
                return (
                  <TestCard
                    key={index}
                    data={item}
                    isTest={true}
                    onClick={(_id: string, slug: string, name: string) => {
                      const route = `/tests/${_id}?name=${name}`;
                      if (canAccessRoute("/tests")) {
                        router.push(route);
                      } else {
                        onBlockedRoute("/tests");
                      }
                    }}
                    threeDots={true}
                    onRemove={(_id: string) => {
                      handleOpenDeleteModal(_id, item?.sessionTitle || "Test");
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[100px]">
              <Typography
                variant="TMedium16"
                className="text-darkGrey !font-acorn"
              >
                No ongoing test found
              </Typography>
            </div>
          )}
        </div>

        {/* Ongoing Exams Section */}
        <div
          className="flex flex-col w-full  2xl:gap-5 gap-4 "
          data-tour-id="dashboard-ongoing-exams"
        >
          <div className="flex items-center justify-between">
            <Typography
              variant="TSemibold24"
              className="!text-2xl !font-acorn "
            >
              Ongoing Exams
            </Typography>
            {!ongoingSessionsLoading && (
              <Button
                onClick={() => {
                  if (canAccessRoute("/ongoing-exams")) {
                    router.push("/ongoing-exams");
                  } else {
                    onBlockedRoute("/ongoing-exams");
                  }
                }}
                variant="default"
                size="icon"
                className="!h-[37px] !text-sm"
                disabled={!ongoingExams || ongoingExams.length === 0}
              >
                <span className="pt-[4px] ">See All</span>
                <ChevronRight className="h-5 w-5 shrink-0 transition-transform duration-200" />
              </Button>
            )}
          </div>
          {ongoingSessionsLoading ? (
            <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]  gap-4  2xl:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TestCardSkelton key={index} />
              ))}
            </div>
          ) : ongoingExams?.length > 0 ? (
            <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]  gap-4  2xl:gap-5">
              {ongoingExams?.slice(0, 4)?.map((item: any, index: number) => {
                return (
                  <TestCard
                    key={index}
                    data={item}
                    onClick={(_id: string, slug: string, name: string) => {
                      const route = `/exams/${_id}?name=${name}`;
                      if (canAccessRoute("/exams")) {
                        router.push(route);
                      } else {
                        onBlockedRoute("/exams");
                      }
                    }}
                    threeDots={true}
                    onRemove={(_id: string) => {
                      handleOpenDeleteModal(_id, item?.sessionTitle || "Exam");
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[100px]">
              <Typography
                variant="TMedium16"
                className="text-darkGrey !font-acorn"
              >
                No ongoing exam found
              </Typography>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleCloseDeleteModal}
        title={`Delete ${deleteModal.itemType === "test" ? "Test" : "Exam"}`}
        text={`Are you sure you want to remove this "${deleteModal.sessionTitle || ""}" session?`}
        buttonText="Remove"
        onDelete={handleConfirmDelete}
        loading={processing}
      />

      {/* Reset Confirmation Modal */}
      <ConfirmationModal
        isOpen={showResetModal}
        onClose={handleCloseResetModal}
        title="Reset Dashboard Progress?"
        text="Are you sure you want to reset the dashboard progress? This will reset all your progress and start from scratch."
        buttonText="Reset"
        onDelete={handleConfirmReset}
        loading={isResetting}
      />
    </>
  );
};

export default DashboardView;
