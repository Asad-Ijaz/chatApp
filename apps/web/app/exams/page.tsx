import React from "react";
import ExamsView from "../../src/views/protectedViews/examVeiw";
import SubscriptionGuard from "../../src/components/shared/subscriptionGuard";

const ExamsPage = () => {
  return (
    <SubscriptionGuard feature="exams">
      <ExamsView />
    </SubscriptionGuard>
  );
};

export default ExamsPage;
