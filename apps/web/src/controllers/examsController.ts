import DefaultController from "./defaultController";

class ExamsController {
  //session using cookies

  static getAllExams(data: any) {
    console.log(data, "data in register");
    return DefaultController.get(
      `/api/user/sessions/getall?sessionType=exam`,
      data
    );
  }
  static createExam(data: any) {
    console.log(data, "data in register");
    return DefaultController.post(`/api/user/session/exam/create`, data);
  }
  static getExamQuestionsByExamId(examId: string) {
    return DefaultController.get(`api/user/session/${examId}/questions`);
  }
  static deleteExam(examId: string) {
    return DefaultController.delete(`/api/user/session/delete/${examId}`);
  }
  static updateExam(examId: string, data: any) {
    return DefaultController.put(`/api/user/session/update/${examId}`, data);
  }
  static postExamQuestionAnswer(questionId: string, data: any) {
    return DefaultController.post(
      `/api/user/session/submit/${questionId}`,
      data
    );
  }
  static postEndSession(sessionId: string, data: any) {
    return DefaultController.post(
      `/api/user/session/end-exam/${sessionId}`,
      data
    );
  }
  static postTerminateSession(sessionId: string, data: any) {
    return DefaultController.post(
      `/api/user/session/complete/${sessionId}`,
      data
    );
  }
  static getExamResult(examId: string, queryParams: any) {
    return DefaultController.get(`/api/user/session/${examId}/results`, queryParams);
  }
}

export default ExamsController;
