import DefaultController from "./defaultController";

class TumourController {
  //session using cookies

  static getTumours(queryParams: any) {
    console.log(queryParams, "queryParams in tumourController");
    return DefaultController.get(
      `api/user/practice/mcq-topics/getall`,
      queryParams
    );
  }
  static postTumourQuestionAnswer(sessionId: string, data: any) {
    console.log(data, "data in register");
    return DefaultController.post(
      `/api/user/practice/submit-mcq-answer/${sessionId}`,
      data
    );
  }
  static getSingleTumour(tumourId: string) {
    return DefaultController.get(`/api/user/practice/mcq-question/${tumourId}`);
  }
  static startPracticeSession(topicId: string) {
    return DefaultController.get(
      `/api/user/practice/start-mcq-session/${topicId}`
    );
  }
  static resetTumourSession(sessionId: string,data:any) {
    return DefaultController.post(
      `/api/user/practice/reset-mcq-session/${sessionId}`,
      data,
    );
  }
}

export default TumourController;
