import DefaultController from "./defatultController";

class TopicController {
  // Log Category methods
  // static createTopic(data: any) {
  //   return DefaultController.post(`/api/admin/topic/create`, data);
  // }

  // static getTopics(queryParams: any) {
  //   return DefaultController.get(
  //     `/api/admin/topic/getall?topicCategory=descriptive`,
  //     queryParams || {}
  //   );
  // }
  static createFolder(data: any) {
    return DefaultController.post(`/api/admin/flashcard-folder/create`, data);
  }
  static createTopic(data: any) {
    return DefaultController.post(`/api/admin/flashcard-topic/create`, data);
  }
  static getTopics(queryParams: any) {
    return DefaultController.get(
      `/api/admin/flashcard-topic/getall`,
      queryParams || {}
    );
  }
  static getFolders(queryParams: any) {
    return DefaultController.get(
      `/api/admin/flashcard-folder/getall`,
      queryParams || {}
    );
  }
  static getQuestionsByTopicId(topicId: string, newQueryParams: any) {
    return DefaultController.get(
      `/api/admin/flashcard-topic/${topicId}/questions`,
      newQueryParams || {}
    );
  }
  static createQuestionOfTopic(data: any) {
    return DefaultController.post(`/api/admin/flashcard-question/create`, data);
  }

  // static createQuestionOfTopic(data: any) {
  //   return DefaultController.post(`/api/admin/question/create`, data);
  // }
  static updateQuestionOfTopic(id: string, data: any) {
    return DefaultController.put(
      `/api/admin/flashcard-question/update/${id}`,
      data
    );
  }
  // static getQuestionsByTopicId(topicId: string) {
  //   return DefaultController.get(`/api/admin/topic/${topicId}/questions`);
  // }
  static deleteQuestionById(questionId: string) {
    return DefaultController.delete(
      `/api/admin/flashcard-question/delete/${questionId} `
    );
  }
  static getTopicById(id: string) {
    return DefaultController.get(`/api/admin/log-category/${id}`);
  }

  static updateTopic(id: string, data: any) {
    return DefaultController.put(
      `/api/admin/flashcard-topic/update/${id}`,
      data
    );
  }

  static deleteTopic(id: string) {
    return DefaultController.delete(`/api/admin/flashcard-topic/delete/${id}`);
  }

  static deleteFolder(folderId: string) {
    return DefaultController.delete(
      `/api/admin/flashcard-folder/delete/${folderId}`
    );
  }
}

export default TopicController;
