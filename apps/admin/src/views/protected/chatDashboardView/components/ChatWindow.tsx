"use client";

import React, { useRef, useEffect } from "react";
import {
  Phone,
  Video,
  Info,
  MoreVertical,
  Plus,
  Paperclip,
  Smile,
  Send,
  Check,
  CheckCheck,
  ArrowLeft,
  Loader2,
  X,
  FileIcon,
  Mic,
  Trash2,
  Languages,
} from "lucide-react";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import EmojiPicker, { Theme } from "emoji-picker-react";

import { Contact, Message } from "../types";
import { formatDate } from "../../../../lib/utils/helperFunction";
import dynamic from "next/dynamic";

const VoiceRecorder = dynamic(() => import("./VoiceRecorder"), {
  ssr: false,
});

const MessageBubble = dynamic(() => import("./MessageBubble"), {
  ssr: false,
});

interface ChatWindowProps {
  activeChat: Contact;
  messages: Message[];
  inputValue: string;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  setInputValue: (value: string) => void;
  currentUserId?: string;
  conversationLoading: boolean;
  onlineUsers: string[];
  handleSendMessage: (text?: string, file?: File | null) => void;
  showInfo: boolean;
  setShowInfo: (show: boolean) => void;
  onBack?: () => void;
  isMobileActive: boolean;
  onSTTClick: () => void;
  onVideoClick?: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  activeChat,
  messages,
  inputValue,
  selectedFile,
  setSelectedFile,
  setInputValue,
  handleSendMessage,
  showInfo,
  setShowInfo,
  onBack,
  isMobileActive,
  currentUserId,
  conversationLoading,
  onlineUsers,
  onSTTClick,
  onVideoClick,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const [filePreview, setFilePreview] = React.useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = React.useState(false);
  const [isRecording, setIsRecording] = React.useState(false);

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const onEmojiClick = (emojiData: any) => {
    setInputValue(inputValue + emojiData.emoji);
    // Optional: focus back to textarea
  };

  useEffect(() => {
    if (selectedFile) {
      if (selectedFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null);
      }
    } else {
      setFilePreview(null);
    }
  }, [selectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
    // Reset file input for future selection
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);
  console.log("messages", messages);
  // Group messages by date for standard UI separators
  const groupedMessages = messages?.reduce((groups: any, msg: any) => {
    const dateLabel = formatDate(msg.createdAt, "long") || "Today";
    if (!groups[dateLabel]) groups[dateLabel] = [];
    groups[dateLabel].push(msg);
    return groups;
  }, {});

  return (
    <div
      className={cn(
        "flex-1 flex flex-col bg-[#0F0F12] transition-all duration-300 relative h-full overflow-hidden text-white",
      )}
    >
      {/* Header with Glassmorphism */}
      <div className="h-[70px] lg:h-[88px] px-4 lg:px-8 flex items-center justify-between border-b border-white/5 bg-[#0F0F12]/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-2 lg:gap-4 overflow-hidden">
          {onBack && (
            <Button
              size="icon"
              className="size-9 rounded-full lg:hidden shrink-0 hover:bg-white/5"
              onClick={onBack}
            >
              <ArrowLeft className="size-4 text-gray-400" />
            </Button>
          )}
          <div className="relative">
            <div className="size-10 lg:size-12 rounded-full overflow-hidden border-2 border-[#1E1E24] shadow-xl shrink-0">
              <img
                src={
                  activeChat?.image ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeChat?.name}`
                }
                alt={activeChat?.name}
                className="size-full object-cover"
              />
            </div>
            {activeChat?._id && onlineUsers.includes(activeChat._id) && (
              <span className="absolute bottom-0 right-0 size-3 bg-green-500 border-2 border-[#0F0F12] rounded-full shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
            )}
          </div>
          <div>
            <Typography
              variant="TSemibold18"
              className="text-white leading-none mb-1 tracking-tight"
            >
              {activeChat?.name}
            </Typography>
            <Typography
              variant="TRegular14"
              className="text-gray-400 text-[12px] flex items-center gap-1.5 font-medium"
            >
              {activeChat?._id && onlineUsers.includes(activeChat._id)
                ? "Active Now"
                : "Offline"}
            </Typography>
          </div>
        </div>

        <div className="flex items-center gap-2 lg:gap-4 shrink-0">
          <Button
            size="icon"
            className="size-9 lg:size-10 rounded-full hover:bg-white/5 hidden lg:inline-flex text-gray-400"
          >
            <Phone className="size-4" />
          </Button>
          <Button
            size="icon"
            type="button"
            className="size-9 lg:size-10 rounded-full hover:bg-white/5 hidden lg:inline-flex text-gray-400"
            onClick={onVideoClick}
            title="Video call"
          >
            <Video className="size-4" />
          </Button>
          <Button
            size="icon"
            className={cn(
              "size-9 lg:size-10 rounded-full transition-all",
              showInfo
                ? "bg-indigo-500/10 text-indigo-400"
                : "text-gray-400 hover:bg-white/5",
            )}
            onClick={() => setShowInfo(!showInfo)}
          >
            <Info className="size-4" />
          </Button>
          <Button
            size="icon"
            className="size-9 lg:size-10 rounded-full hover:bg-white/5 text-gray-400"
          >
            <MoreVertical className="size-4" />
          </Button>
        </div>
      </div>

      {/* Message Thread */}
      {conversationLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="size-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 lg:p-10 space-y-6 lg:space-y-8 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/black-orchid.png')] bg-fixed"
        >
          {Object.keys(groupedMessages || {}).map((date) => (
            <React.Fragment key={date}>
              <div className="flex justify-center mb-8 mt-4">
                <div className="px-5 py-1.5 bg-white/5 backdrop-blur-md rounded-full border border-white/5 shadow-xl">
                  <Typography
                    variant="TMedium14"
                    className="text-gray-400 text-[11px] uppercase tracking-[0.2em] font-bold"
                  >
                    {date}
                  </Typography>
                </div>
              </div>

              {groupedMessages[date].map((msg: any) => {
                const isMe =
                  msg.sender === "me" || msg.senderId === currentUserId;
                return (
                  <MessageBubble
                    key={msg._id || msg.id}
                    msg={msg}
                    isMe={isMe}
                    activeChat={activeChat}
                    currentUserId={currentUserId}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Luxury Dark Input Area */}
      <div className="p-4 lg:p-6 bg-[#0F0F12] border-t border-white/5">
        {selectedFile && (
          <div className="mb-4 flex items-center gap-4 p-3 bg-[#1E1E24] rounded-2xl animate-in slide-in-from-bottom duration-300 border border-white/5 shadow-2xl">
            {filePreview ? (
              <div className="relative size-16 rounded-xl overflow-hidden shadow-xl border border-white/10">
                <img
                  src={filePreview}
                  alt="Preview"
                  className="size-full object-cover"
                />
              </div>
            ) : (
              <div className="size-16 rounded-xl bg-white/5 flex items-center justify-center shadow-xl border border-white/5">
                <FileIcon className="size-8 text-[#06B6D4]" />
              </div>
            )}
            <div className="flex-1 overflow-hidden">
              <Typography variant="TMedium14" className="truncate text-white">
                {selectedFile.name}
              </Typography>
              <Typography
                variant="TRegular14"
                className="text-[10px] text-gray-500 uppercase font-bold"
              >
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB •{" "}
                {selectedFile.type}
              </Typography>
            </div>
            <Button
              size="icon"
              className="size-8 rounded-full hover:bg-red-500/10 text-red-500 transition-colors"
              onClick={() => setSelectedFile(null)}
            >
              <X className="size-4" />
            </Button>
          </div>
        )}
        <div
          className={cn(
            "relative bg-[#1E1E24] rounded-[24px] lg:rounded-[28px] flex items-center gap-2 border border-transparent shadow-2xl overflow-hidden min-h-[60px] transition-all duration-500 px-2 py-2",
            isRecording &&
              "ring-2 ring-red-500/20 bg-[#0F0F12] border-red-500/20",
          )}
        >
          {isRecording ? (
            <VoiceRecorder
              isRecording={isRecording}
              setIsRecording={setIsRecording}
              onSend={(file) => handleSendMessage("", file)}
              onCancel={() => setIsRecording(false)}
            />
          ) : (
            <>
              <div className="flex items-center gap-1 pl-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  size="icon"
                  className="size-10 rounded-full hover:bg-white/5 text-gray-400 transition-colors hidden sm:inline-flex"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="size-5" />
                </Button>
              </div>

              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Write a message..."
                className="flex-1 bg-transparent border-none outline-none resize-none py-3 px-2 font-ttCommons text-white placeholder:text-gray-500 min-h-[44px] max-h-[120px]"
                rows={1}
              />

              <div className="flex items-center gap-2 pr-1 relative">
                {showEmojiPicker && (
                  <div
                    ref={pickerRef}
                    className="absolute bottom-full right-0 mb-4 z-[100] shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden border border-white/10 animate-in fade-in slide-in-from-bottom-2 duration-300"
                  >
                    <EmojiPicker
                      onEmojiClick={onEmojiClick}
                      autoFocusSearch={false}
                      theme={Theme.DARK}
                      width={300}
                      height={400}
                    />
                  </div>
                )}
                <Button
                  size="icon"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={cn(
                    "size-10 rounded-full transition-all duration-300 hidden sm:inline-flex",
                    showEmojiPicker
                      ? "bg-white/10 text-cyan-400"
                      : "text-gray-400 hover:bg-white/5",
                  )}
                >
                  <Smile className="size-5" />
                </Button>

                {inputValue.trim() || selectedFile ? (
                  <Button
                    onClick={() => handleSendMessage()}
                    size="icon"
                    className={cn(
                      "size-10 p-0 rounded-full transition-all duration-500 shadow-xl bg-gradient-to-br from-[#06B6D4] to-[#4F46E5] text-white shadow-cyan-500/30 scale-100 ring-2 ring-white/10",
                    )}
                  >
                    <Send className="size-4" />
                  </Button>
                ) : (
                  <Button
                    size="icon"
                    onClick={() => setIsRecording(true)}
                    className="size-10 rounded-full hover:bg-white/5 text-gray-400 flex sm:hidden"
                  >
                    <Mic className="size-5" />
                  </Button>
                )}

                {!inputValue.trim() && !selectedFile && (
                  <>
                    <Button
                      size="icon"
                      onClick={onSTTClick}
                      className="size-10 rounded-full hover:bg-white/5 text-gray-400 hidden sm:inline-flex"
                      title="Speech to Text"
                    >
                      <Languages className="size-5" />
                    </Button>
                    <Button
                      size="icon"
                      onClick={() => setIsRecording(true)}
                      className="size-10 rounded-full hover:bg-white/5 text-gray-400 hidden sm:inline-flex"
                      title="Voice Message"
                    >
                      <Mic className="size-5" />
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
