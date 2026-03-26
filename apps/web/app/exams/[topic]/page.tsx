import React from "react";
import ExamDetailView from "../../../src/views/protectedViews/examDetailView";
import SubscriptionGuard from "../../../src/components/shared/subscriptionGuard";

const ExamDetailPage = () => {
  return (
    <SubscriptionGuard feature="exams">
      <ExamDetailView />
    </SubscriptionGuard>
  );
};

export default ExamDetailPage;
