import DefaultController from "./defatultController";

class ChatController {
  static joinConversation(data: { senderId: string; receiverId: string }) {
    return DefaultController.post("/chat/conversation", data);
  }
  static sendMessage(data: any) {
    return DefaultController.post("chat/send-message", data);
  }
  static getUserConversation(userId: string) {
    return DefaultController.get(`chat/conversations/${userId}`);
  }
  static getConversation(conversationId: string) {
    return DefaultController.get(`chat/messages/${conversationId}`);
  }
  static markAsRead(data: { conversationId: string; userId: string }) {
    return DefaultController.post("chat/mark-as-read", data);
  }
}

export default ChatController;
