import React from "react";
import TumoursView from "../../src/views/protectedViews/tumours";
import SubscriptionGuard from "../../src/components/shared/subscriptionGuard";

const TumourPage = () => {
  return (
    <SubscriptionGuard feature="tumours">
      <TumoursView />
    </SubscriptionGuard>
  );
};

export default TumourPage;
