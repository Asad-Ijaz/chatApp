import DefaultController from "./defaultController";

class FlashcardsController {
  //session using cookies

  static getFlashcards(queryParams: any) {
    console.log(queryParams, "queryParams in flashcardsController");
    return DefaultController.get(
      `/api/user/practice/flashcard-topics/getall`,
      queryParams,
    );
  }
  static getFolders(queryParams: any) {
    console.log(queryParams, "queryParams in flashcardsController");
    return DefaultController.get(
      `api/user/practice/flashcard-topics/getall`,
      queryParams,
    );
  }
  static postFlashcardQuestionAnswer(sessionId: string, data: any) {
    console.log(data, "data in register");
    return DefaultController.post(
      `/api/user/practice/submit-flashcard-answer/${sessionId}`,
      data,
    );
  }
  static startFlashcardSession(topicId: string) {
    return DefaultController.get(
      `/api/user/practice/start-flashcard-session/${topicId}`,
    );
  }
  static resetFlashcardSession(sessionId: string,data:any) {
    return DefaultController.post(
      `/api/user/practice/reset-flashcard-session/${sessionId}`,
      data,
    );
  }
}

export default FlashcardsController;
