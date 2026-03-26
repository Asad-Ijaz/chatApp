import ExamResultView from "../../../../src/views/protectedViews/examResult";
import SubscriptionGuard from "../../../../src/components/shared/subscriptionGuard";

const ExamResultPage = () => {
  return (
    <SubscriptionGuard feature="exams">
      <ExamResultView />
    </SubscriptionGuard>
  );
};

export default ExamResultPage;
