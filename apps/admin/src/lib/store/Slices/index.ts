import AuthSlice from "./AuthSlice";
import UserSlice from "./UserSlice";
import topicSlice from "./topicSlice";
import questionSlice from "./questionSlice";
import mcqTopicSlice from "./mcqTopicSlice";
import blogSlice from "./blogSlice"
import chatSlice from "./chatSlice";

export const rootReducer: any = {
  Auth: AuthSlice,
  User: UserSlice,
  topicSlice: topicSlice,
  questionSlice: questionSlice,
  mcqTopicSlice: mcqTopicSlice,
  blogSlice: blogSlice,
  Chat: chatSlice,
};
