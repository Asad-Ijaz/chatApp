"use client";
import TestCard from "@/components/shared/testCard";
import React, { useEffect, useState } from "react";
import DashboardNavbarV2 from "../../../../../../packages/ui/src/components/shared/dashboardLayout/dashboardNavabarV2";
import CreateTestModal from "./createTestModal";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import StartTourButton from "../../../components/shared/tour/StartTourButton";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useTests } from "../../../lib/hooks/useTests";
import TopicCardSkeleton from "../../../components/shared/skeletons/topicCardSkeleton";
import { Typography } from "@/components/shared/typography";
import { useRouter } from "nextjs-toploader/app";
import { useSearchParams } from "next/navigation";
import { useQueryParams } from "@/lib/helperFunction";
import { useACL } from "../../../lib/hooks/useACL";

const TestView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
  const { params, updateParams } = useQueryParams();
  const searchParams = useSearchParams();
  const search = searchParams.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "";
  const currentPage = Number(searchParams.get("page") || 1);
  const [filters, setFilters] = useState<{ sortBy: string }>({
    sortBy: sortBy,
  });

  // Sync filters with URL params when sortBy changes
  useEffect(() => {
    setFilters({ sortBy: sortBy });
  }, [sortBy]);
  const [openCreateTestModal, setOpenCreateTestModal] = useState(false);
  const handleCreateTest = () => {
    setOpenCreateTestModal(!openCreateTestModal);
  };
  const { tests, isLoading } = useTests({
    sortBy: sortBy || "",
    search: search,
    page: currentPage,
    limit: 10,
  });
  console.log(tests, "tests");

  const buttonChild = (
    <>{/* <MLPRandomIcon className="" color="white" /> */}+ Create Test</>
  );

  return (
    <>
      {/* <div data-tour-id="tests-navbar"> */}
        <DashboardNavbarV2
          title="Tests"
          buttonChild={buttonChild}
          onSearch={() => {}}
          selectTriggerClassName="!border-2 !border-black"
          searchPlaceholder="Search.."
          hideSortBy={true}
          onButtonClick={handleCreateTest}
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
          onSignOut={signoutHandler().handleSignOut}
          onManageSubscription={handleManageSubscription}
          hasSubscription={!!isSubscriptionActive}
          currentSearchValue={search}
          onProfileClick={() => router.push("/my-profile")}
        />
      {/* </div> */}
      <div
        className="py-5 2xl:px-[50px] md:px-[30px] px-4 flex flex-col 2xl:gap-10 lg:gap-8 gap-6"
        data-tour-id="tests-view"
      >
        {isLoading ? (
          <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]  gap-4  2xl:gap-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <TopicCardSkeleton key={index} />
            ))}
          </div>
        ) : tests?.length > 0 ? (
          <div className="grid w-full  grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))]  gap-4  2xl:gap-5">
            {tests?.map((item: any, index: number) => {
              return (
                <TestCard
                  key={index}
                  data={item}
                  isTest={true}
                  onClick={(_id: string, name: string, status: string) => {
                    if (status === "completed") {
                      router.push(
                        `/tests/${_id}?name=${name}&status=${status}`,
                      );
                    } else {
                      router.push(`/tests/${_id}?name=${name} `);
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
              No Test Found
            </Typography>
          </div>
        )}
      </div>
      {openCreateTestModal && (
        <CreateTestModal
          open={openCreateTestModal}
          onClose={handleCreateTest}
        />
      )}
    </>
  );
};

export default TestView;
