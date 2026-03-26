import DefaultController from "./defaultController";

class TestsController {
  //session using cookies

  static getAllTests(data: any) {
    console.log(data, "data in register");
    return DefaultController.get(
      `/api/user/sessions/getall?sessionType=test`,
      data
    );
  }
  static createTest(data: any) {
    console.log(data, "data in register");
    return DefaultController.post(`/api/user/session/test/create`, data);
  }
  static getTestQuestionsByTestId(testId: string) {
    return DefaultController.get(`api/user/session/${testId}/questions`);
  }
  static deleteTest(testId: string) {
    return DefaultController.delete(`/api/user/session/delete/${testId}`);
  }
  static updateTest(testId: string, data: any) {
    return DefaultController.put(`/api/user/session/update/${testId}`, data);
  }
  static postTestQuestionAnswer(questionId: string, data: any) {
    return DefaultController.post(
      `/api/user/session/submit/${questionId}`,
      data
    );
  }
  static postEndSession(sessionId: string) {
    return DefaultController.post(`api/user/session/end/${sessionId}`, null);
  }

  static getTestResult(testId: string, queryParams: any) {
    return DefaultController.get(
      `/api/user/session/${testId}/results`,
      queryParams
    );
  }
}

export default TestsController;
