import React from "react";
import TestDetailView from "../../../src/views/protectedViews/testDetailView";
import SubscriptionGuard from "../../../src/components/shared/subscriptionGuard";

const TestDetailPage = () => {
  return (
    <SubscriptionGuard feature="tests">
      <TestDetailView />
    </SubscriptionGuard>
  );
};

export default TestDetailPage;
