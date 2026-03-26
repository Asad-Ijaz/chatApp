"use client";
import TestCard from "@/components/shared/testCard";
import React, { useEffect, useState } from "react";
import DashboardNavbarV2 from "../../../../../../packages/ui/src/components/shared/dashboardLayout/dashboardNavabarV2";
import { useRouter } from "nextjs-toploader/app";
import ExamdetailModal from "./examdetailModal";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import StartTourButton from "../../../components/shared/tour/StartTourButton";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useExams } from "../../../lib/hooks/useExams";
import TopicCardSkeleton from "../../../components/shared/skeletons/topicCardSkeleton";
import { Typography } from "@/components/shared/typography";
import { useSearchParams } from "next/navigation";
import { useQueryParams } from "@/lib/helperFunction";
import { useACL } from "../../../lib/hooks/useACL";
const ExamsView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();

  const { params, updateParams } = useQueryParams();
  const searchParams = useSearchParams();
  const search = searchParams.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "";
  const currentPage = Number(searchParams.get("page") || 1);
  const [filters, setFilters] = useState<{ sortBy: string }>({
    sortBy: sortBy,
  });
  const { isSubscriptionActive } = useACL();

  // Sync filters with URL params when sortBy changes
  useEffect(() => {
    setFilters({ sortBy: sortBy });
  }, [sortBy]);
  const [openExamDetailModal, setOpenExamDetailModal] = useState(false);
  const { isLoading, exams } = useExams({
    sortBy: sortBy || "",
    search: search,
    page: currentPage,
    limit: 10,
  });
  const handleExamDetailModal = () => {
    setOpenExamDetailModal(!openExamDetailModal);
  };
  const testCardData = [
    {
      title: "Liver Research",
      time: 2,
      questions: 100,
    },
    {
      title: "Brain Cells",
      time: 2,
      questions: 40,
    },
    {
      title: "Neuropathy",
      time: 2,
      questions: 5,
    },
    {
      title: "Heart Diseases",
      time: 2,
      questions: 10,
    },
    {
      title: "General Physician",
      time: 2,
      questions: 10,
    },
    {
      title: "Surgical Tools",
      time: 2,
      questions: 10,
    },
    {
      title: "Body’s Power House",
      time: 2,
      questions: 10,
    },
    {
      title: "Cells at Work",
      time: 2,
      questions: 10,
    },
  ];
  console.log(testCardData, "testCardData");
  const buttonChild = <>Start Exam</>;
  return (
    <>
      <div data-tour-id="exams-navbar">
        <DashboardNavbarV2
          title="Exams"
          filters={filters}
          buttonChild={buttonChild}
          onSearch={() => {}}
          searchPlaceholder="Search.."
          selectTriggerClassName="!border-2 !border-black"
          onButtonClick={handleExamDetailModal}
          onProfileClick={() => router.push("/my-profile")}
          hideSortBy={true}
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
          onSignOut={signoutHandler().handleSignOut}
          onManageSubscription={handleManageSubscription}
          hasSubscription={!!isSubscriptionActive}
          renderTourButton={<StartTourButton />}
          currentSearchValue={search}
        />
      </div>
      <div
        className="pb-5 pt-5 2xl:px-[50px] md:px-[30px] px-4 flex flex-col 2xl:gap-10 lg:gap-8 gap-6"
        data-tour-id="exams-view"
      >
        {isLoading ? (
          <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]  gap-[10px]  2xl:gap-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <TopicCardSkeleton key={index} />
            ))}
          </div>
        ) : exams?.length > 0 ? (
          <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]  gap-[10px]  2xl:gap-5">
            {exams?.map((item: any, index: number) => {
              return (
                <TestCard
                  key={index}
                  data={item}
                  isTest={true}
                  onClick={(
                    _id: string,

                    name: string,
                    status: string,
                  ) => {
                    if (status === "completed") {
                      router.push(
                        `/exams/${_id}?name=${name}&status=${status}`,
                      );
                    } else {
                      router.push(`/exams/${_id}?name=${name}`);
                    }
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center min-h-[400px]">
            <Typography
              variant="TMedium16"
              className="text-darkGrey !font-acorn"
            >
              No Exam Found
            </Typography>
          </div>
        )}
      </div>
      {openExamDetailModal && (
        <ExamdetailModal
          open={openExamDetailModal}
          onClose={handleExamDetailModal}
        />
      )}
    </>
  );
};

export default ExamsView;
