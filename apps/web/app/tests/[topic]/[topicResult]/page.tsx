import React from "react";
import TestResultView from "../../../../src/views/protectedViews/testResultView";
import SubscriptionGuard from "../../../../src/components/shared/subscriptionGuard";

const TestResultPage = () => {
  return (
    <SubscriptionGuard feature="tests">
      <TestResultView />
    </SubscriptionGuard>
  );
};

export default TestResultPage;
