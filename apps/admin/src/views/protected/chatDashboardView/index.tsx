"use client";

import React, { useState } from "react";
import { contacts as allContacts, initialMessages } from "./constants";
import { Message, Contact } from "./types";
import Sidebar from "./components/Sidebar";
import ContactsList from "./components/ContactsList";
import ChatWindow from "./components/ChatWindow";
import InfoPanel from "./components/InfoPanel";
import { Typography } from "@/components/shared/typography";
import { Send, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "../../../lib/hooks/authHook";
import { useUsers } from "../../../lib/hooks/userHook";
import { useChat } from "../../../lib/hooks/chatHook";
// import { SpeechToText } from "./files";
import { SpeechToText } from "../../../components/speech";
import { X, Mic } from "lucide-react";
const ChatSystemView = () => {
  const { user } = useAuth();
  const { isLoading: usersLoading, users } = useUsers({ page: 1, limit: 10 });
  const {
    joinConversation,
    conversationId,
    conversation,
    messages,
    sendMessage,
    onlineUsers,
    userConversations,
    updateRecentChat,
    markMessagesAsRead,
    isLoading: conversationLoading,
  } = useChat();

  // --- States ---
  const [activeChat, setActiveChat] = useState<any>(null);
  const [inputValue, setInputValue] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showInfo, setShowInfo] = useState(false); // Default false for mobile cleaner look
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileChatActive, setIsMobileChatActive] = useState(false);
  const [showContactsList, setShowContactsList] = useState(false);
  const [isSTTActive, setIsSTTActive] = useState(false);

  // Mark active chat as read only when we receive unread messages from the other user
  React.useEffect(() => {
    const lastMessage = conversation?.[conversation.length - 1];
    const isFromOther = lastMessage && lastMessage.senderId !== user?.id;
    const isUnread =
      lastMessage && !lastMessage.read && lastMessage.status !== "read";

    if (conversationId && isFromOther && isUnread) {
      markMessagesAsRead(conversationId);
    }
  }, [conversationId, conversation, markMessagesAsRead, user?.id]);

  // --- Handlers ---
  const handleConversation = async (contact: any) => {
    setActiveChat(contact);
    setIsMobileChatActive(true);

    // Add to recent chats and move to top via Redux
    updateRecentChat(contact);

    if (user?.id && contact._id) {
      try {
        await joinConversation({
          senderId: user.id,
          receiverId: contact._id,
        });
      } catch (error) {
        console.error("Failed to start conversation:", error);
      }
    }
  };

  // --- Handlers ---
  const handleSendMessage = (text?: string, file?: File | null) => {
    if (!conversationId || !user?.id) return;

    const finalText = text !== undefined ? text : inputValue;
    const finalFile = file !== undefined ? file : selectedFile;

    if (!finalText.trim() && !finalFile) return;

    // Detect type if it's a voice message or other file
    let messageType = "text";
    if (finalFile) {
      if (finalFile.type.startsWith("audio/")) messageType = "audio";
      else if (finalFile.type.startsWith("image/")) messageType = "image";
      else if (finalFile.type.startsWith("video/")) messageType = "video";
      else messageType = "file";
    }

    sendMessage({
      conversationId: conversationId,
      senderId: user?.id,
      text: finalText,
      file: finalFile,
      type: messageType,
    });

    // Clear state if we used the state-bound message
    if (text === undefined) setInputValue("");
    if (file === undefined) setSelectedFile(null);
  };

  const handleSTTResult = React.useCallback((text: string) => {
    setInputValue(text);
  }, []);

  return (
    <div className="flex h-[calc(100vh)] w-full items-center overflow-hidden bg-[#0F0F12]   border border-white/5 shadow-2xl relative font-ttCommons text-white">
      {/* 1. Sidebar - Contact List */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        users={users}
        userConversations={userConversations}
        isLoading={usersLoading}
        activeChatId={activeChat?._id}
        onConversation={handleConversation}
        setShowContactsList={setShowContactsList}
        onlineUsers={onlineUsers}
        isHidden={false}
        onSTTClick={() => setIsSTTActive(true)}
      />

      {/* 2. Main Area (Chat or Contacts List) */}
      <div
        className={cn("flex-1 h-full overflow-hidden relative bg-[#0F0F12]")}
      >
        {showContactsList && (
          <div className="absolute inset-0 z-[100] flex items-center justify-end p-6 lg:p-12 animate-in fade-in duration-300 pointer-events-none">
            {/* Contacts Card */}
            <div className="w-full max-w-lg h-full max-h-[750px] relative z-20 pointer-events-auto animate-in slide-in-from-right duration-500 shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
              <ContactsList
                users={users}
                isLoading={usersLoading}
                onlineUsers={onlineUsers}
                onClose={() => setShowContactsList(false)}
                onSelect={(contact) => {
                  handleConversation(contact);
                  setShowContactsList(false);
                }}
              />
            </div>
            {/* Backdrop for 'in air' feel */}
            <div
              className="absolute inset-0 bg-[#0F0F12]/80 backdrop-blur-[8px] -z-10 pointer-events-auto"
              onClick={() => setShowContactsList(false)}
            />
          </div>
        )}

        {isSTTActive && (
          <div className="absolute inset-0 z-[100] flex items-center justify-center p-6 lg:p-12 animate-in fade-in duration-300 pointer-events-none">
            {/* STT Card */}
            <div className="w-full max-w-xl relative z-20 pointer-events-auto animate-in zoom-in duration-500 shadow-[0_30px_60px_rgba(0,0,0,0.5)] bg-[#1E1E24] p-8 rounded-[32px] border border-white/10">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                    <Mic className="size-5 text-indigo-400" />
                  </div>
                  <Typography
                    variant="TSemibold20"
                    className="text-white font-acorn"
                  >
                    Dictate Message
                  </Typography>
                </div>
                <Button
                  size="icon"
                  onClick={() => setIsSTTActive(false)}
                  className="size-10 rounded-full hover:bg-white/5 text-gray-400"
                >
                  <X className="size-5" />
                </Button>
              </div>

              <SpeechToText
                onTranscriptChange={handleSTTResult}
                className="w-full"
                placeholder="Start speaking and your words will appear here..."
              />

              <div className="mt-8 flex justify-end">
                <Button
                  onClick={() => setIsSTTActive(false)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 h-12 rounded-2xl transition-all"
                >
                  Done
                </Button>
              </div>
            </div>
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-[#0F0F12]/80 backdrop-blur-[8px] -z-10 pointer-events-auto"
              onClick={() => setIsSTTActive(false)}
            />
          </div>
        )}

        {activeChat ? (
          <ChatWindow
            activeChat={activeChat}
            messages={conversation}
            inputValue={inputValue}
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            conversationLoading={conversationLoading}
            setInputValue={setInputValue}
            handleSendMessage={handleSendMessage}
            showInfo={showInfo}
            setShowInfo={setShowInfo}
            onBack={() => setIsMobileChatActive(false)}
            isMobileActive={isMobileChatActive}
            currentUserId={user?.id}
            onlineUsers={onlineUsers}
            onSTTClick={() => setIsSTTActive(true)}
          />
        ) : (
          <div className="flex-1 flex h-full items-center justify-center flex-col gap-6 p-10 text-center animate-in fade-in duration-700 bg-[url('https://www.transparenttextures.com/patterns/black-orchid.png')] bg-fixed">
            <div className="relative">
              <div className="size-32 rounded-[40px] bg-cyan-500/10 flex items-center justify-center shadow-2xl shadow-black ring-1 ring-white/10 rotate-12">
                <Send className="size-14 text-cyan-400 -rotate-12" />
              </div>
              <div className="absolute -bottom-2 -right-2 size-12 rounded-full bg-cyan-500 border-4 border-[#0F0F12] flex items-center justify-center shadow-xl">
                <Plus className="size-6 text-white" />
              </div>
            </div>
            <div className="max-w-[420px]">
              <Typography
                variant="TSemibold36"
                className="text-white font-acorn mb-3 tracking-tight"
              >
                Your messages, in one place.
              </Typography>
              <Typography
                variant="TSemibold16"
                className="text-gray-500 leading-relaxed mb-6 font-medium text-[16px]"
              >
                Select a conversation from the sidebar or start a new one to
                begin chatting with your contacts.
              </Typography>
              <Button
                onClick={() => setShowContactsList(true)}
                className="bg-gradient-to-r from-[#06B6D4] to-[#4F46E5] hover:from-[#0891B2] hover:to-[#4338CA] text-white px-10 py-7 rounded-2xl text-lg transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-cyan-600/20"
              >
                Start New Chat
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Info Sidebar (Conditionally Visible) */}
      {showInfo && activeChat && (
        <InfoPanel activeChat={activeChat} setShowInfo={setShowInfo} onlineUsers={onlineUsers} />
      )}

      {/* Global Styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .animate-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ChatSystemView;
