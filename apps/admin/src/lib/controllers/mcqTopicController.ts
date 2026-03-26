import DefaultController from "./defatultController";

class McqTopicController {
  // Log Category methods
  // static createTopic(data: any) {
  //   return DefaultController.post(`/api/admin/topic/create`, data);
  // }

  // static getTopics(queryParams: any) {
  //   return DefaultController.get(
  //     `/api/admin/topic/getall?topicCategory=mcq`,
  //     queryParams || {}
  //   );
  // }
  static createTopic(data: any) {
    return DefaultController.post(`/api/admin/mcq-topic/create`, data);
  }

  static getTopics(queryParams: any) {
    return DefaultController.get(
      `/api/admin/mcq-topic/getall`,
      queryParams || {}
    );
  }
  static getQuestionsByTopicId(topicId: string, newQueryParams: any) {
    return DefaultController.get(
      `/api/admin/mcq-topic/${topicId}/questions`,
      newQueryParams || {}
    );
  }

  static createQuestionOfTopic(data: any) {
    return DefaultController.post(`/api/admin/mcq-question/create`, data);
  }
  static updateQuestionOfTopic(id: string, data: any) {
    return DefaultController.put(`/api/admin/mcq-question/update/${id}`, data);
  }
  // static getQuestionsByTopicId(topicId: string) {
  //   return DefaultController.get(`/api/admin/topic/${topicId}/questions`);
  // }
  static deleteQuestionById(questionId: string) {
    return DefaultController.delete(
      `/api/admin/mcq-question/delete/${questionId} `
    );
  }
  static getTopicById(id: string) {
    return DefaultController.get(`/api/admin/log-category/${id}`);
  }

  static updateTopic(id: string, data: any) {
    return DefaultController.put(`/api/admin/mcq-topic/update/${id}`, data);
  }

  static deleteTopic(id: string) {
    return DefaultController.delete(`/api/admin/mcq-topic/delete/${id}`);
  }
}

export default McqTopicController;
