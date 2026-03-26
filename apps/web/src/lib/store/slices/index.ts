import AuthSlice from "./authSlice";
import UserSlice from "./userSlice";
import DashboardSlice from "./dashboardSlice";
import TumoursSlice from "./tumoursSlice";
import FlashcardsSlice from "./flashCardSlice";
import TestsSlice from "./testsSlice";
import ExamsSlice from "./examsSlice";
import BlogSlice from "./blogSlice";

export const rootReducer: any = {
  Auth: AuthSlice,
  User: UserSlice,
  Dashboard: DashboardSlice,
  tumoursSlice: TumoursSlice,
  flashcardsSlice: FlashcardsSlice,
  testsSlice: TestsSlice,
  examsSlice: ExamsSlice,
  blogSlice: BlogSlice,
};
