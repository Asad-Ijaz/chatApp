import { OngoingTestsView } from "../../src/views/protectedViews/ongoingTestsView";
import SubscriptionGuard from "../../src/components/shared/subscriptionGuard";

export default function OngoingTestsPage() {
  return (
    <SubscriptionGuard feature="tests">
      <OngoingTestsView />
    </SubscriptionGuard>
  );
}
