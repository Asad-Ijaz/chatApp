import React from "react";
import TumourDetailView from "../../../src/views/protectedViews/tumourDetailView";
import SubscriptionGuard from "../../../src/components/shared/subscriptionGuard";

const TumourDetailPage = () => {
  return (
    <SubscriptionGuard feature="tumours">
      <TumourDetailView />
    </SubscriptionGuard>
  );
};

export default TumourDetailPage;
