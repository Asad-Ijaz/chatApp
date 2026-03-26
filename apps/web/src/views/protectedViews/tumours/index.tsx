"use client";
import React, { useState, useEffect, useCallback } from "react";
import DashboardNavbarV2 from "../../../../../../packages/ui/src/components/shared/dashboardLayout/dashboardNavabarV2";
import { MLPRandomIcon } from "@/components/shared/icons";
import TopicCard from "@repo/ui/components/shared/topicCard";
import { useSearchParams } from "next/navigation";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useTumours } from "../../../lib/hooks/useTumours";
import TopicCardSkeleton from "../../../components/shared/skeletons/topicCardSkeleton";
import { Typography } from "@/components/shared/typography";
import { TablePagination } from "@repo/ui/components/shared/tablePagination";
import { useRouter } from "nextjs-toploader/app";
import { useQueryParams } from "@/lib/helperFunction";
import { useACL } from "../../../lib/hooks/useACL";
import ToastController from "../../../controllers/toastController";
import ModelBox from "@/components/shared/modelBox";
import { ArrowRightCircle, Clock, RotateCw } from "lucide-react";
import ConfirmationModal from "@/components/shared/confirmationModal";
import { CALLBACK_STATUS } from "../../../lib/const/callback.consts";
import Link from "next/link";
import StartTourButton from "../../../components/shared/tour/StartTourButton";

const TumoursView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const [comingSoonModel, setComingSoonModel] = useState(false);

  const { isSubscriptionActive } = useACL();
  const { params, updateParams } = useQueryParams();
  const searchParams = useSearchParams();
  const search = searchParams.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "";
  const currentPage = Number(searchParams.get("page") || 1);
  const [filters, setFilters] = useState<{ sortBy: string }>({
    sortBy: sortBy,
  });
  const [resetSessionModel, setResetSessionModel] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [selectedSession, setSelectedSession] = useState<{
    id: string | null;
    name: string | null;
  } | null>(null);
  const [resetSessionIds, setResetSessionIds] = useState<string[]>([]);

  // Sync filters with URL params when sortBy changes
  useEffect(() => {
    setFilters({ sortBy: sortBy });
  }, [sortBy]);

  const buttonChild = (
    <>
      <MLPRandomIcon className="" color="white" />
      Random
    </>
  );

  const { tumours, isLoading, pagination, resetSessionHander } = useTumours({
    sortBy: sortBy,
    search: search,
    page: currentPage,
    limit: 10,
  });
  console.log(tumours, "@tumours");

  const resetSessionHandlerCallback: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (data: any) => {
      ToastController.success(data || "Session reset successfully.");
      setProcessing(false);
      setResetSessionModel(false);
      const sessionId = selectedSession?.id;
      if (sessionId) {
        setResetSessionIds((prev) =>
          prev.includes(sessionId) ? prev : [...prev, sessionId],
        );
      }
      setSelectedSession(null);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload || "Failed to reset session.");
      setResetSessionModel(false);
      setProcessing(false);
    },
  };
  const handleRandomTumour = useCallback(() => {
    if (!tumours || tumours?.length === 0) {
      ToastController.error("No tumours available");
      return;
    }

    // Filter tumours that have questions > 0
    const tumoursWithQuestions = tumours.filter(
      (tumour: any) =>
        tumour?.numberOfQuestions && tumour?.numberOfQuestions > 0,
    );

    if (tumoursWithQuestions.length === 0) {
      ToastController.error("No tumours with questions available");
      return;
    }

    // Get a random index from the filtered tumours array
    const randomIndex = Math.floor(Math.random() * tumoursWithQuestions.length);
    const randomTumour = tumoursWithQuestions[randomIndex];

    // Extract the required properties
    const tumourId = randomTumour?._id;
    const slug = randomTumour?.slug || "";
    const name = randomTumour?.name || "";

    if (!tumourId) {
      ToastController.error("Invalid tumour data");
      return;
    }

    // Navigate to the random tumour
    router.push(`/tumours/${tumourId}?slug=${slug}&name=${name}`);
  }, [tumours, router]);
  return (
    <>
      {/* <div data-tour-id="tumours-navbar"> */}
        <DashboardNavbarV2
          title="Tumours"
          onSearch={(value: string) => {
            console.log("search", value);
          }}
          isMostLeast={true}
          hideSortBy={false}
          selectTriggerClassName="!border-2 !border-black"
          searchPlaceholder="Search.."
          onProfileClick={() => router.push("/my-profile")}
          filters={filters}
          setFilters={(newFiltersOrUpdater) => {
            setFilters((prevFilters) => {
              const newFilters =
                typeof newFiltersOrUpdater === "function"
                  ? newFiltersOrUpdater(prevFilters)
                  : newFiltersOrUpdater;
              updateParams({ sortBy: newFilters.sortBy });
              return newFilters;
            });
          }}
          buttonChild={buttonChild}
          onButtonClick={handleRandomTumour}
          onSignOut={signoutHandler().handleSignOut}
          onManageSubscription={handleManageSubscription}
          hasSubscription={!!isSubscriptionActive}
          renderTourButton={<StartTourButton />}
          currentSearchValue={search}
        />
      {/* </div> */}

      <div
        className="pb-5 2xl:px-[50px] md:px-[30px] px-4 flex flex-col 2xl:gap-10 lg:gap-8 gap-6"
        data-tour-id="tumours-view"
      >
        {isLoading ? (
          <div className="pt-5 grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))]  gap-4  2xl:gap-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <TopicCardSkeleton key={index} />
            ))}
          </div>
        ) : tumours?.length > 0 ? (
          <div className="grid w-full pt-5  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))]  gap-4  2xl:gap-5">
            {tumours?.map((item: any, index: number) => {
              const totalQuestions = item?.numberOfQuestions || 0;
              const correctAnswers =
                item?.session?.microReport?.correctAnswers || 0;
              const incorrectAnswers =
                item?.session?.microReport?.incorrectAnswers || 0;
              const attemptedQuestions = correctAnswers + incorrectAnswers;
              const isSessionReset =
                !!item?.session?._id &&
                resetSessionIds.includes(item.session._id);
              const progress =
                totalQuestions > 0
                  ? isSessionReset
                    ? 0
                    : (attemptedQuestions / totalQuestions) * 100
                  : 0;
              return (
                <div key={index} className="h-full">
                  <TopicCard
                    threeDots={false}
                    data={item}
                    numberOfQuestions={item?.numberOfQuestions}
                    isFlashcardTopic={false}
                    onClick={(_id: string, slug: string, name: string) => {
                      if (item?.numberOfQuestions > 0) {
                        router.push(
                          `/tumours/${_id}?slug=${slug}&name=${name}`,
                        );
                      } else {
                        setComingSoonModel(true);
                      }
                    }}
                    progress={
                      item?.session?.microReport || isSessionReset
                        ? progress
                        : undefined
                    }
                    menuItems={[
                      {
                        label: "Reset Session",
                        icon: <RotateCw className={`w-4 h-4 text-white`} />,
                        onClick: (_sessionId: string, topicData?: any) => {
                          const sessionId =
                            topicData?.session?._id ?? item?.session?._id;
                          const sessionName =
                            topicData?.name ?? item?.name ?? null;
                          if (!sessionId) {
                            ToastController.error(
                              "No active session found to reset.",
                            );
                            return;
                          }
                          setSelectedSession({
                            id: sessionId,
                            name: sessionName,
                          });
                          setResetSessionModel(true);
                        },
                      },
                      {
                        label: "Continue Session",
                        icon: <ArrowRightCircle />,
                        onClick: (_id: string, topicData?: any) => {
                          const slug = topicData?.slug ?? item?.slug ?? "";
                          const name = topicData?.name ?? item?.name ?? "";
                          if (item?.numberOfQuestions > 0) {
                            router.push(
                              `/tumours/${_id}?slug=${slug}&name=${name}`,
                            );
                          } else {
                            setComingSoonModel(true);
                          }
                        },
                      },
                    ]}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center min-h-[400px]">
            <Typography
              variant="TMedium16"
              className="text-darkGrey !font-acorn"
            >
              No Tumour Found
            </Typography>
          </div>
        )}
      </div>
      <ModelBox
        title=""
        open={comingSoonModel}
        onClose={() => setComingSoonModel(false)}
      >
        <div className="flex flex-col gap-2 pb-5">
          <div className="relative w-max mx-auto">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
            <div className="relative bg-primary/10 rounded-full p-8 flex items-center justify-center">
              <Clock className="w-16 h-16 text-primary" strokeWidth={1.5} />
            </div>
          </div>
          <div className="flex flex-col gap-4 items-center">
            <Typography variant="TSemibold40" className="text-black font-acorn">
              Coming Soon
            </Typography>
            <Typography
              variant="TRegular16"
              className="text-grey font-arial max-w-md text-center"
            >
              We are currently expanding our database. Questions for this topic
              will be available in the next content update.
            </Typography>
          </div>
        </div>
      </ModelBox>
      <ConfirmationModal
        isOpen={resetSessionModel}
        onClose={() => {
          setResetSessionModel(false);
          setSelectedSession(null);
        }}
        title="Reset Session"
        text={`Are you sure you want to reset the session? This will reset all your "${selectedSession?.name}" session progress and start from scratch.`}
        buttonText="Reset"
        onDelete={() => {
          console.log(selectedSession?.id, "sessionid");
          resetSessionHander(
            selectedSession?.id ?? "null",
            (status: string, data?: any) => {
              const callback = resetSessionHandlerCallback[status];
              callback && callback(data);
            },
          );
        }}
        loading={processing}
      />
      {/* Pagination */}
      {/* <div className="flex sm:justify-end justify-center 2xl:px-[50px] px-[30px]">
        <TablePagination
          totalPages={pagination?.totalPages || 0}
          paginationItemClass=""
        />
      </div> */}
    </>
  );
};

export default TumoursView;
