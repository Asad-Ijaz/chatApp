"use client";

import React from "react";
import { Check, CheckCheck, FileIcon, Paperclip } from "lucide-react";
import { Typography } from "@/components/shared/typography";
import { cn } from "@/lib/utils";
import { Message, Contact } from "../types";
import { formatDate } from "../../../../lib/utils/helperFunction";
import VoicePlayer from "./VoicePlayer";

interface MessageBubbleProps {
  msg: Message;
  isMe: boolean;
  activeChat: Contact;
  currentUserId?: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  msg,
  isMe,
  activeChat,
  currentUserId,
}) => {
  const msgTime = msg.time || formatDate(msg.createdAt, "time");

  return (
    <div
      className={cn(
        "flex w-full group animate-in fade-in slide-in-from-bottom-3 duration-500",
        isMe ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "flex max-w-[85%] gap-4",
          isMe ? "flex-row-reverse" : "flex-row",
        )}
      >
        {!isMe && (
          <div className="size-9 rounded-[14px] overflow-hidden mt-auto shrink-0 shadow-2xl border border-white/5">
            <img
              src={
                activeChat.image ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeChat.name}`
              }
              className="size-full object-cover"
              alt=""
            />
          </div>
        )}
        <div
          className={cn("flex flex-col", isMe ? "items-end" : "items-start")}
        >
          <div
            className={cn(
              "px-5 py-3.5 rounded-[22px] shadow-2xl transition-all duration-300 min-w-[40px] leading-relaxed",
              msg.type === "audio"
                ? "bg-transparent border-none p-0 shadow-none"
                : isMe
                  ? "bg-gradient-to-br from-[#06B6D4] to-[#4F46E5] text-white rounded-br-[4px] shadow-cyan-500/10"
                  : "bg-[#1E1E24] text-gray-100 rounded-bl-[4px] border border-white/5 shadow-black/20",
            )}
          >
            {/* File / Media Rendering */}
            <MessageContent msg={msg} isMe={isMe} activeChat={activeChat} />

            {/* Text Rendering */}
            {msg.text && (
              <Typography variant="TRegular16" className="leading-relaxed">
                {msg.text}
              </Typography>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2 px-1">
            <Typography
              variant="TRegular14"
              className="text-[10px] text-gray-500 font-bold"
            >
              {msgTime}
            </Typography>
            {isMe && (
              <div
                className={cn(
                  msg.status === "read" || (msg as any).read
                    ? "text-cyan-400"
                    : "text-gray-500",
                )}
              >
                {msg.status === "read" || (msg as any).read ? (
                  <CheckCheck className="size-3" />
                ) : (
                  <Check className="size-3" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MessageContent: React.FC<{
  msg: Message;
  isMe: boolean;
  activeChat: Contact;
}> = ({ msg, isMe, activeChat }) => {
  const url = msg.fileUrl || msg.url;

  if (msg.type === "image" || (url && !msg.type)) {
    return (
      <div className="mb-2">
        <img
          src={url}
          className="rounded-xl max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
          alt="shared"
          onClick={() => window.open(url, "_blank")}
        />
      </div>
    );
  }

  if (msg.type === "video") {
    return (
      <div className="mb-2">
        <video src={url} controls className="rounded-xl max-w-full h-auto" />
      </div>
    );
  }

  if (msg.type === "audio") {
    return (
      <VoicePlayer
        src={url || ""}
        isMe={isMe}
        avatar={activeChat.image}
        name={activeChat.name}
      />
    );
  }

  if (msg.type === "file") {
    return (
      <div
        className="flex items-center gap-3 p-3 bg-white/5 rounded-xl mb-2 hover:bg-white/10 transition-colors cursor-pointer border border-white/5 shadow-xl"
        onClick={() => window.open(url, "_blank")}
      >
        <div className="p-2 bg-white/10 rounded-lg shadow-xl">
          <Paperclip className="size-5 text-gray-200" />
        </div>
        <div className="flex-1 overflow-hidden">
          <Typography variant="TMedium14" className="truncate text-gray-200">
            {msg.fileUrl?.split("/").pop() || "Document"}
          </Typography>
          <Typography
            variant="TRegular14"
            className="text-[10px] text-gray-500 uppercase font-semibold tracking-wider font-bold"
          >
            Download File
          </Typography>
        </div>
      </div>
    );
  }

  return null;
};

export default MessageBubble;
