import DefaultController from "./defatultController";

class UserController {
  static getUsers(queryParams: any) {
    return DefaultController.get("/auth/all-users");
  }

  static getDashboardStats(queryParams: any) {
    return DefaultController.get(
      "/api/admin/dashboard/stats",
      queryParams || {}
    );
  }
  static updateExamDate(data: any) {
    return DefaultController.put("/api/admin/update-exam-date", data);
  }

  static getExamDate() {
    return DefaultController.get("/api/admin/get-exam-date", {});
  }
}

export default UserController;
