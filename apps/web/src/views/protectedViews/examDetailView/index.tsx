"use client";
import React from "react";
import DetailPageNavbar from "@repo/ui/components/shared/dashboardLayout/detailPageNavbar";
import { useParams, useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import TestPractice from "./testPractice";
import { useSingleTest, useTests } from "../../../lib/hooks/useTests";
import { Oval } from "react-loader-spinner";
import SplashLoader from "@/components/shared/splashLoader";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useACL } from "../../../lib/hooks/useACL";
import VerticalTimelineSwiper from "./swiper";
import { useSingleExam } from "../../../lib/hooks/useExams";
import ExamResultView from "../examResult";

const ExamDetailView = () => {
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
  const router = useRouter();
  const params = useParams();
  const topicSlug = useSearchParams().get("slug") as string;
  const name = useSearchParams().get("name") as string;
  const sesstionStatus = useSearchParams().get("status") as string;
  const topicId = params?.topic as string;
  const decodedTopicSlug = topicSlug
    ? topicSlug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "";
  // console.log(questions,decodedTopicSlug, "dhdh");
  const {
    examQuestionsArray,
    isLoading,
    handleSubmitExamQuestionAnswer,
    handleEndSession,
    handleTerminateSession,
    timeInfo,
    paper,
  } = useSingleExam(topicId);
  console.log(timeInfo, "timeInfo");
  const breadCrumbOptions = [
    {
      label: "Home",
      href: "/dashboard",
    },
    {
      label: "Exams",
      href: "/exams",
    },
    {
      label: `${name}`,
      href: `/exams/${decodedTopicSlug}`,
    },
  ];

  return (
    <div>
      <DetailPageNavbar
        title={`Exam Details`}
        options={breadCrumbOptions}
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
      {examQuestionsArray.length === 0 && !isLoading && (
        <div className="flex items-center justify-center h-screen">
          No questions found
        </div>
      )}
      {sesstionStatus === "completed" ? (
        <ExamResultView />
      ) : isLoading ? (
        <SplashLoader isOval={true} />
      ) : (
        <TestPractice
          testQuestionsArray={examQuestionsArray}
          handleSubmitTestQuestionAnswer={handleSubmitExamQuestionAnswer}
          handleEndSession={handleEndSession}
          handleTerminateSession={handleTerminateSession}
          timeInfo={timeInfo}
          paper={paper}
        />
      )}
    </div>
  );
};

export default ExamDetailView;
