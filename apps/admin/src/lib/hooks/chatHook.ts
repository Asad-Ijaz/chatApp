import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ChatController from "../controllers/chatController";
import {
  setConversationId,
  setConversation,
  setUserConversations,
  addNewMessage,
  setOnlineUsers,
  updateRecentChat,
  updateMessage,
  setLastMessage,
  markReadLocally,
} from "../store/Slices/chatSlice";
import { socket, connectSocket } from "../config/socket";

export const useChat = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();

  const conversation = useSelector((state: any) => state.Chat.conversation);
  const userConversations = useSelector((state: any) => state.Chat.userConversations);
  const conversationId = useSelector((state: any) => state.Chat.conversationId);
  const messages = useSelector((state: any) => state.Chat.messages);
  const onlineUsers = useSelector((state: any) => state.Chat.onlineUsers);
  const user = useSelector((state: any) => state.Auth.user?.user);

  // 1. Refs for Socket Stability
  // We use refs so the socket listeners always have the LATEST state 
  // without needing to re-bind the listener every time a variable changes.
  const activeChatIdRef = useRef(conversationId);
  const userConversationsRef = useRef(userConversations);

  useEffect(() => {
    activeChatIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    userConversationsRef.current = userConversations;
  }, [userConversations]);

  // 2. Fetching Conversations
  const getUserConversations = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      const res: any = await ChatController.getUserConversation(userId);
      dispatch(setUserConversations(res || []));
      return res;
    } catch (err: any) {
      setError(err);
      console.error("Fetch Conversations Error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  // 3. Joining a Chat
  const joinConversation = useCallback(
    async (payload: { senderId: string; receiverId: string }) => {
      try {
        setIsLoading(true);
        const res: any = await ChatController.joinConversation(payload);
        const convData = res?.data;

        if (convData?._id) {
          dispatch(setConversationId(convData._id));
          connectSocket();
          // We still join the specific room for focused message delivery
          socket.emit("joinConversation", convData._id);

          const convRes: any = await ChatController.getConversation(convData._id);
          dispatch(setConversation(convRes));
        }
        return res;
      } catch (err: any) {
        setError(err);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );

  // 4. Mark as Read
  const markMessagesAsRead = useCallback(
    async (convId: string) => {
      if (!user?.id || !convId) return;
      try {
        dispatch(markReadLocally({ 
          conversationId: convId, 
          readerId: user.id, 
          currentUserId: user.id 
        }));
        await ChatController.markAsRead({ conversationId: convId, userId: user.id });
      } catch (err) {
        console.error("Failed to mark messages as read:", err);
      }
    },
    [dispatch, user?.id]
  );

  // 5. Sending Message
  const sendMessage = useCallback(
    async (data: { conversationId: string; senderId: string; text: string; type?: string; file?: File | null }) => {
      try {
        let payload: any;
        if (data.file) {
          payload = new FormData();
          payload.append("conversationId", data.conversationId);
          payload.append("senderId", data.senderId);
          payload.append("text", data.text || "");
          payload.append("file", data.file);
        } else {
          payload = {
            ...data,
            type: data.type || "text",
          };
        }

        const res: any = await ChatController.sendMessage(payload);
        const newMessage = res?.data;

        if (newMessage) {
          // Logic A: Update the chat thread immediately for the sender
          dispatch(addNewMessage(newMessage));

          // Logic B: Update sidebar locally for the sender
          dispatch(setLastMessage({
              conversationId: data.conversationId,
              lastMessage: newMessage,
              incrementUnread: false
          }));
        }
        
        return res;
      } catch (err) {
        console.error("Send message error:", err);
        throw err;
      }
    },
    [dispatch]
  );

  // 6. SOCKET LISTENERS (The Fix)
  useEffect(() => {
    if (!user?.id) return;

    connectSocket();
    socket.emit("registerUser", user.id);
    getUserConversations(user.id);

    // Listener: Online Users
    socket.on("onlineUsers", (users: string[]) => {
      dispatch(setOnlineUsers(users));
    });

    // Listener: Read Receipts
    socket.on("messagesRead", (payload: any) => {
      dispatch(markReadLocally({ 
        conversationId: payload.conversationId,
        readerId: payload.userId,
        currentUserId: user?.id
      }));
    });

    // Listener: Global Message Receiver
    socket.on("receiveMessage", (data: any) => {
      // Handle the payload structure from the server: { message: Message, conversationId: string }
      // Or fallback if the server sends the message object directly
      const message = data.message || data;
      const messageConvId = data.conversationId || message.conversationId;
      
      const currentActiveId = activeChatIdRef.current;
      const isCurrentChat = currentActiveId === messageConvId;

      // Logic A: Update the chat thread if user is looking at it
      // Avoid adding duplicate messages if we already added it via sendMessage response
      if (isCurrentChat) {
         dispatch(addNewMessage(message));
      }

      // Logic B: Update the Sidebar (Always)
      const existsInSidebar = userConversationsRef.current.some(
        (c: any) => c._id === messageConvId
      );

      if (!existsInSidebar) {
        // New chat? Refresh the list to bring it to the top
        getUserConversations(user.id);
      } else {
        // Existing chat? Just update the last message and unread count
        dispatch(setLastMessage({
          conversationId: messageConvId,
          lastMessage: message,
          incrementUnread: !isCurrentChat && message.senderId !== user.id // Only count unread if chat isn't open and it's from the other person
        }));
      }
    });

    return () => {
      socket.off("onlineUsers");
      socket.off("messagesRead");
      socket.off("receiveMessage");
    };
  }, [user?.id, dispatch, getUserConversations, markMessagesAsRead]);

  return {
    conversationId,
    conversation,
    userConversations,
    messages,
    isLoading,
    error,
    onlineUsers,
    joinConversation,
    getUserConversations,
    sendMessage,
    markMessagesAsRead,
    updateRecentChat: (contact: any) => dispatch(updateRecentChat(contact)),
  };
};