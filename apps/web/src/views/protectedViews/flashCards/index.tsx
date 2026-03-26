"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import DashboardNavbarV2 from "../../../../../../packages/ui/src/components/shared/dashboardLayout/dashboardNavabarV2";
import { MLPRandomIcon } from "@/components/shared/icons";
import { useSearchParams } from "next/navigation";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import TopicCardSkeleton from "../../../components/shared/skeletons/topicCardSkeleton";
import StartTourButton from "../../../components/shared/tour/StartTourButton";
import { Typography } from "@/components/shared/typography";
// import { TablePagination } from "@repo/ui/components/shared/tablePagination";
import { useFlashcards } from "../../../lib/hooks/useFlashcards";
import { useRouter } from "nextjs-toploader/app";
import { useQueryParams } from "@/lib/helperFunction";
import { useACL } from "../../../lib/hooks/useACL";
import ToastController from "../../../controllers/toastController";
import ModelBox from "@/components/shared/modelBox";
import { ArrowRightCircle, Clock, RotateCcw, RotateCw } from "lucide-react";
import FolderAccordion from "@repo/ui/components/shared/folderAccordion";
import FolderTopicCard from "@repo/ui/components/shared/folderTopicCard";
import ConfirmationModal from "@/components/shared/confirmationModal";
import { CALLBACK_STATUS } from "../../../lib/const/callback.consts";

const FlashcardsView = () => {
  const [comingSoonModel, setComingSoonModel] = useState(false);
  const [topicName, setTopicName] = useState("");
  const { params, updateParams } = useQueryParams();
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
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
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  );
  const [selectedSessionName, setSelectedSessionName] = useState<string | null>(
    null,
  );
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

  const { folders, isLoading, pagination, resetSessionHander } = useFlashcards({
    page: currentPage,
    limit: 60,
    search: search,
    sortBy: sortBy,
  });

  // Extract all topics from all folders into a flat array for random selection
  const allTopics = useMemo(() => {
    if (!folders || !Array.isArray(folders)) return [];
    const topics: any[] = [];
    folders.forEach((folder: any) => {
      if (Array.isArray(folder.topics)) {
        topics.push(...folder.topics);
      }
    });
    return topics;
  }, [folders]);

  const handleRandomFlashcard = useCallback(() => {
    if (!allTopics || allTopics?.length === 0) {
      ToastController.error("No flashcards available");
      return;
    }

    // Filter topics that have questions > 0
    const topicsWithQuestions = allTopics.filter(
      (topic: any) => topic?.numberOfQuestions && topic?.numberOfQuestions > 0,
    );

    if (topicsWithQuestions.length === 0) {
      ToastController.error("No flashcards with questions available");
      return;
    }

    // Get a random index from the filtered topics array
    const randomIndex = Math.floor(Math.random() * topicsWithQuestions.length);
    const randomTopic = topicsWithQuestions[randomIndex];

    // Extract the required properties
    const topicId = randomTopic?._id;
    const slug = randomTopic?.slug || "";
    const name = randomTopic?.name || "";

    if (!topicId) {
      ToastController.error("Invalid flashcard data");
      return;
    }

    // Navigate to the random flashcard
    router.push(`/flash-cards/${topicId}?slug=${slug}&name=${name}`);
  }, [allTopics, router]);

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

      setSelectedSessionId(null);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload || "Failed to reset session.");
      setResetSessionModel(false);
      setProcessing(false);
    },
  };
  return (
    <>
      {/* <div data-tour-id="flashcards-navbar"> */}
        <DashboardNavbarV2
          title="Flashcards"
          onSearch={(value: string) => {
            console.log("search", value);
          }}
          selectTriggerClassName="!border-2 !border-black"
          searchPlaceholder="Search.."
          onProfileClick={() => router.push("/my-profile")}
          filters={filters}
          isMostLeast={true}
          hideSortBy={false}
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
          onButtonClick={handleRandomFlashcard}
          onSignOut={signoutHandler().handleSignOut}
          onManageSubscription={handleManageSubscription}
          hasSubscription={!!isSubscriptionActive}
          renderTourButton={<StartTourButton />}
          isLoading={isLoading}
          currentSearchValue={search}
        />
      {/* </div> */}

      <div
        className="py-5 2xl:px-[50px] md:px-[30px] px-4 flex flex-col 2xl:gap-10 lg:gap-8 gap-6"
        data-tour-id="flashcards-view"
      >
        <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
          {isLoading ? (
            <div className="grid w-full  grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 xl:grid-cols-3  gap-4  2xl:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TopicCardSkeleton key={index} />
              ))}
            </div>
          ) : folders?.length > 0 ? (
            <div className="h-full">
              <div className="flex flex-col gap-4 2xl:gap-5">
                {folders?.map((item: any, index: number) => {
                  return (
                    <FolderAccordion
                      key={index}
                      data={item}
                      hideMenu={true}
                      renderAsGrid={false}
                    >
                      {!item?.topics || item?.topics?.length === 0 ? null : (
                        <div className="grid w-full grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 xl:grid-cols-3  gap-4  2xl:gap-5  ">
                          {item?.topics?.map(
                            (topic: any, topicIndex: number) => {
                              const totalQuestions =
                                topic?.numberOfQuestions || 0;
                              const correctAnswers =
                                topic?.session?.microReport?.correctAnswers ||
                                0;
                              const incorrectAnswers =
                                topic?.session?.microReport?.incorrectAnswers ||
                                0;
                              const attemptedQuestions =
                                correctAnswers + incorrectAnswers;
                              const isSessionReset =
                                !!topic?.session?._id &&
                                resetSessionIds.includes(topic.session._id);
                              const progress =
                                totalQuestions > 0
                                  ? isSessionReset
                                    ? 0
                                    : (attemptedQuestions / totalQuestions) *
                                      100
                                  : 0;
                              return (
                                <div key={topicIndex} className="h-full">
                                  <div className="h-full transition-all duration-300 hover:rounded-[10px]">
                                    <FolderTopicCard
                                      data={topic}
                                      isTest={true}
                                      sessionTitle={topic?.name}
                                      isFlashcardTopic={true}
                                      progress={
                                        topic?.session?.microReport ||
                                        isSessionReset
                                          ? progress
                                          : undefined
                                      }
                                      onClick={(
                                        _id: string,
                                        slug: string,
                                        name: string,
                                      ) => {
                                        // CHECK: Only navigate if there are questions, else open modal
                                        if (topic?.numberOfQuestions > 0) {
                                          router.push(
                                            `/tests/${_id}?slug=${slug}&name=${name}`,
                                          );
                                        } else {
                                          setTopicName(topic?.name);
                                          setComingSoonModel(true);
                                        }
                                      }}
                                      threeDots={false}
                                      menuItems={[
                                        {
                                          label: "Reset Session",
                                          icon: (
                                            <RotateCw
                                              className={`w-4 h-4 text-white`}
                                            />
                                          ),
                                          onClick: () => {
                                            setSelectedSession({
                                              id: topic?.session?._id ?? null,
                                              name: topic?.name ?? null,
                                            });
                                            setResetSessionModel(true);
                                          },
                                        },
                                        {
                                          label: "Continue Session",
                                          icon: (
                                            <ArrowRightCircle
                                              className={`w-4 h-4 text-white`}
                                            />
                                          ),
                                          onClick: (
                                            _id: string,
                                            topicData?: any,
                                          ) => {
                                            const slug =
                                              topicData?.slug ??
                                              topic?.slug ??
                                              "";
                                            const name =
                                              topicData?.name ??
                                              topic?.name ??
                                              "";
                                            if (topic?.numberOfQuestions > 0) {
                                              router.push(
                                                `/flash-cards/${_id}?slug=${slug}&name=${name}`,
                                              );
                                            } else {
                                              setTopicName(topic?.name);
                                              setComingSoonModel(true);
                                            }
                                          },
                                        },
                                      ]}
                                      onCardClick={(_id: string) => {
                                        // CHECK: Only navigate if there are questions, else open modal
                                        if (topic?.numberOfQuestions > 0) {
                                          router.push(
                                            `/flash-cards/${_id}?name=${topic?.name}`,
                                          );
                                        } else {
                                          setTopicName(topic?.name);
                                          setComingSoonModel(true);
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </div>
                      )}
                    </FolderAccordion>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
              <Typography
                variant="TMedium16"
                className="text-darkGrey !font-acorn"
              >
                No flashcards found
              </Typography>
            </div>
          )}
        </div>
      </div>
      <ModelBox
        title={topicName}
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
          setSelectedSessionId(null);
          setSelectedSessionName(null);
        }}
        title="Reset Session"
        text={`Are you sure you want to reset the session? This will reset all your "${selectedSession?.name}" session progress and start from scratch.`}
        buttonText="Reset"
        onDelete={() => {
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

export default FlashcardsView;
