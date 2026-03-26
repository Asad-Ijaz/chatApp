import DefaultController from "./defatultController";

class QuestionController {
  // Log Category methods
  static createQuestion(topicId: string, data: any) {
    return DefaultController.post(
      `/api/admin/question/create/${topicId}`,
      data
    );
  }

  static getQuestions(queryParams: any) {
    return DefaultController.get(
      `/api/admin/question/getall`,
      queryParams || {}
    );
  }

  static getQuestionById(id: string) {
    return DefaultController.get(`api/admin/question/${id}`);
  }

  static updateQuestion(id: string, data: any) {
    return DefaultController.put(`/api/admin/question/update/${id}`, data);
  }

  static deleteQuestion(id: string) {
    return DefaultController.delete(`/api/admin/question/delete/${id}`);
  }
}

export default QuestionController;
