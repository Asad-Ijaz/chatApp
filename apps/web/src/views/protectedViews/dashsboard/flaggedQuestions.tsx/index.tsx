"use client";
import DetailPageNavbar from "@/components/shared/dashboardLayout/detailPageNavbar";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { signoutHandler } from "../../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../../components/shared/subscriptionHandler";
import { useACL } from "../../../../lib/hooks/useACL";
import { useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { useQueryParams } from "@repo/ui/lib/helperFunction";
import { useFlaggedQuestions } from "../../../../lib/hooks/useDashboard";
import FlaggedQuestionsTab from "./flaggedQuestionsTab";

const FlaggedQuestionsView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
  const breadCrumbOptions = [
    {
      label: "Home",
      href: "/dashboard",
    },
    {
      label: "Flagged Questions",
      href: "/dashboard/flagged-questions",
    },
  ];

  const searchParams = useSearchParams();
  const { deleteParams } = useQueryParams();
  const [tabValue, setTabValue] = useState("2");
  const prevTabValueRef = useRef<string>(tabValue);
  const page: number = Number(searchParams?.get("page")) || 1;

  // Remove page parameter when tab changes
  useEffect(() => {
    // Only remove page if tab actually changed (not on initial mount)
    if (prevTabValueRef.current !== tabValue) {
      if (searchParams?.get("page")) {
        deleteParams(["page"]);
      }
      prevTabValueRef.current = tabValue;
    }
  }, [tabValue, deleteParams, searchParams]);

  const queryParams = useMemo(() => {
    return {
      flashcardLimit: 10,
      flashcardPage: page,
      tumourLimit: 10,
      tumourPage: page,
    };
  }, [page]);

  const { flaggedQuestionsData, isLoading } = useFlaggedQuestions(queryParams);

  return (
    <>
      <DetailPageNavbar
        title="Flagged Questions"
        options={breadCrumbOptions}
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
      <div className="2xl:px-[50px] md:px-[30px] px-4 ">
        <FlaggedQuestionsTab
          data={flaggedQuestionsData}
          isLoading={isLoading}
          onChange={(value: string) => setTabValue(value)}
        />
      </div>
    </>
  );
};

export default FlaggedQuestionsView;
