"use client";
import React from "react";
import DetailPageNavbar from "../../../../../../packages/ui/src/components/shared/dashboardLayout/detailPageNavbar";
import { useParams, useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import TestPractice from "./testPractice";
import { useSingleTest } from "../../../lib/hooks/useTests";
import SplashLoader from "@/components/shared/splashLoader";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useACL } from "../../../lib/hooks/useACL";
import TestResultView from "../testResultView";

const TestDetailView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
  const params = useParams();
  const topicSlug = useSearchParams().get("slug") as string;
  const name = useSearchParams().get("name") as string;
  const sessionStatus = useSearchParams().get("status") as string;
  const topicId = params?.topic as string;
  const decodedTopicSlug = topicSlug
    ? topicSlug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "";

  const {
    testQuestionsArray,
    isLoading,
    handleSubmitTestQuestionAnswer,
    handleEndSession,
    paper,
  } = useSingleTest(topicId);
  console.log(testQuestionsArray, "questions");
  const breadCrumbOptions = [
    {
      label: "Home",
      href: "/dashboard",
    },
    {
      label: "Tests",
      href: "/tests",
    },
    {
      label: `${name}`,
      href: `/tests/${decodedTopicSlug}`,
    },
  ];

  return (
    <div>
      <DetailPageNavbar
        title={`Test Details`}
        options={breadCrumbOptions}
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
      {testQuestionsArray.length === 0 && !isLoading && (
        <div className="flex items-center justify-center h-screen">
          No questions found
        </div>
      )}
      {sessionStatus === "completed" ? (
        <TestResultView />
      ) : isLoading ? (
        <SplashLoader isOval={true} />
      ) : (
        <TestPractice
          testQuestionsArray={testQuestionsArray}
          handleSubmitTestQuestionAnswer={handleSubmitTestQuestionAnswer}
          handleEndSession={handleEndSession}
          paper={paper}
        />
      )}
    </div>
  );
};

export default TestDetailView;
