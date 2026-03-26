import { OngoingExamsView } from "../../src/views/protectedViews/ongoingExamsView";
import SubscriptionGuard from "../../src/components/shared/subscriptionGuard";

export default function OngoingExamsPage() {
  return (
    <SubscriptionGuard feature="exams">
      <OngoingExamsView />
    </SubscriptionGuard>
  );
}
