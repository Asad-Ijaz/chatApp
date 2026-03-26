import React from "react";
import TestView from "../../src/views/protectedViews/testsview";
import SubscriptionGuard from "../../src/components/shared/subscriptionGuard";

const TestPage = () => {
  return (
    <SubscriptionGuard feature="tests">
      <TestView />
    </SubscriptionGuard>
  );
};

export default TestPage;
