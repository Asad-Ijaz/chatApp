import DefaultController from "./defaultController";

class PracticeSessionController {
  static startPracticeSession(topicId: string) {
    return DefaultController.get(
      `/api/user/practice/start-mcq-session/${topicId}`
    );
  }
}
export default PracticeSessionController;

