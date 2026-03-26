import React from "react";
import FlashCardsView from "../../src/views/protectedViews/flashCards";
import SubscriptionGuard from "../../src/components/shared/subscriptionGuard";

const FlashCards = () => {
  return (
    <SubscriptionGuard feature="flash-cards">
      <FlashCardsView />
    </SubscriptionGuard>
  );
};

export default FlashCards;
