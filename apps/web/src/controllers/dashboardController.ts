import DefaultController from "./defaultController";

class DashboardController {
  //session using cookies

  static getStats(data: any) {
    console.log(data, "data in register");
    return DefaultController.get(`/api/user/dashboard/stats`, data);
  }
  static getOngoingSessions() {
    return DefaultController.get(`/api/user/dashboard/ongoing-sessions`);
  }
  static deleteOngoingSession(testId: string) {
    return DefaultController.delete(`/api/user/session/delete/${testId}`);
  }
  static getFlaggedQuestions(data: any) {
    console.log(data, "data in register");
    return DefaultController.get(`/api/user/practice/flagged-questions`, data);
  }
  static resetDashboardProgress() {
    return DefaultController.delete(`/api/user/dashboard/reset-progress`);
  }
  static getExamDate() {
    return DefaultController.get("/api/admin/get-exam-date", {});
  }
}

export default DashboardController;
