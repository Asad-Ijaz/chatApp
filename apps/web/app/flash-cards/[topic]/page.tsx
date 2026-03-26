import React from "react";
import FlashCardDetailView from "../../../src/views/protectedViews/flashcardsDetail";
import SubscriptionGuard from "../../../src/components/shared/subscriptionGuard";

const FlashCardDetailPage = () => {
  return (
    <SubscriptionGuard feature="flash-cards">
      <FlashCardDetailView />
    </SubscriptionGuard>
  );
};

export default FlashCardDetailPage;
