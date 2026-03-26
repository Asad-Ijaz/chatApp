import { createSlice } from "@reduxjs/toolkit";

interface ChatState {
  conversationId: string;
  userConversations: any[];
  conversation: any[];
  onlineUsers: string[];
  recentChats: any[];
}

const initialState: ChatState = {
  conversationId: "",
  userConversations: [],
  conversation: [],
  onlineUsers: [],
  recentChats: [],
};

export const chatSlice = createSlice({
  name: "chatSlice",
  initialState,
  reducers: {
    setConversationId: (state, { payload }) => {
      state.conversationId = payload;
    },
    setConversation: (state, { payload }) => {
      state.conversation = payload;
    },
    setUserConversations: (state, { payload }) => {
      state.userConversations = payload;
    },
    addNewMessage: (state, { payload }) => {
      const exists = state.conversation.some(m => m._id === payload._id || (m.id && m.id === payload.id));
      if (!exists) {
        state.conversation = [...(state.conversation || []), payload];
      }
    },
    
    setLastMessage: (state, { payload }) => {
      // payload: { conversationId: string, lastMessage: any, incrementUnread?: boolean }
      const index = state.userConversations?.findIndex(
        (c) => c._id === payload.conversationId,
      );
      if (index !== -1) {
        const conv = state.userConversations[index];
        const updatedConv = { 
          ...conv, 
          lastMessage: payload.lastMessage,
          unreadCount: payload.incrementUnread ? (conv.unreadCount || 0) + 1 : (conv.unreadCount || 0)
        };
        state.userConversations.splice(index, 1);
        state.userConversations.unshift(updatedConv);
      }
    },
    markReadLocally: (state, { payload }) => {
      // payload: { conversationId: string, readerId?: string, currentUserId?: string }
      const index = state.userConversations?.findIndex(
        (c) => c._id === payload.conversationId,
      );

      // If the current user is the one who read messages
      if (payload.readerId === payload.currentUserId) {
        if (index !== -1) {
          state.userConversations[index].unreadCount = 0;
        }
      } else {
        // If the other person read our messages, update the statuses to 'read'
        state.conversation = state.conversation.map((m) =>
          m.conversationId === payload.conversationId
            ? { ...m, read: true, status: "read" }
            : m,
        );

        if (index !== -1) {
            // Also update status of last message in sidebar for sender's view
            if (state.userConversations[index].lastMessage) {
                state.userConversations[index].lastMessage.read = true;
                state.userConversations[index].lastMessage.status = "read";
            }
        }
      }
    },
    setOnlineUsers: (state, { payload }) => {
      state.onlineUsers = payload;
    },
    setRecentChats: (state, { payload }) => {
      state.recentChats = payload;
    },
    updateRecentChat: (state, { payload }) => {
      // payload should be the contact/user object
      const filtered = state.recentChats.filter(c => c._id !== payload._id);
      state.recentChats = [payload, ...filtered];
    },
    updateMessage: (state, { payload }) => {
      // payload: { oldId: string, newMessage: any }
      const index = state.conversation.findIndex(m => m._id === payload.oldId || m.id === payload.oldId);
      if (index !== -1) {
        state.conversation[index] = payload.newMessage;
      }
    },
  },
});

export const {
  setConversationId,
  setConversation,
  setUserConversations,
  addNewMessage,
  setOnlineUsers,
  setRecentChats,
  updateRecentChat,
  updateMessage,
  setLastMessage,
  markReadLocally,
} = chatSlice.actions;

export default chatSlice.reducer;
