import React from "react";
import { Typography } from "@/components/shared/typography";
import { cn } from "@/lib/utils";
import { formatDate } from "../../lib/utils/helperFunction";

interface ChatCardProps {
  conversation: any;
  isActive: boolean;
  isOnline: boolean;
  onSelect: (user: any) => void;
  isCollapsed: boolean;
  enrichedUser: any;
  lastMsgText: string;
  lastMsgTime: string;
}

const ChatCard: React.FC<ChatCardProps> = ({
  conversation,
  isActive,
  isOnline,
  onSelect,
  isCollapsed,
  enrichedUser,
  lastMsgText,
  lastMsgTime,
}) => {
  return (
    <div
      onClick={() => onSelect(enrichedUser)}
      className={cn(
        "flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-500 group relative overflow-hidden",
        isActive
          ? "bg-gradient-to-r from-[#06B6D4] to-[#4F46E5] shadow-[0_10px_30px_rgba(6,182,212,0.3)] translate-x-1"
          : "hover:bg-white/5 active:scale-[0.98]",
      )}
    >
      {/* Subtle overlay for active card depth */}
      {isActive && (
        <div className="absolute inset-0 bg-white/5 pointer-events-none" />
      )}

      {/* Avatar */}
      <div className="relative shrink-0">
        <div
          className={cn(
            "size-14 rounded-2xl overflow-hidden border-2 transition-all duration-500",
            isActive ? "border-cyan-400/50 scale-102 shadow-2xl" : "border-white/10",
          )}
        >
          <img
            src={
              enrichedUser.image ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${enrichedUser.name}`
            }
            alt={enrichedUser.name}
            className="size-full object-cover"
          />
        </div>
        {isOnline && (
          <div
            className={cn(
              "absolute -bottom-0.5 -right-0.5 size-4 rounded-full border-2 border-[#0F0F12] shadow-sm ring-1 ring-white/5 bg-green-500",
            )}
          />
        )}
      </div>

      {/* Contact Info */}
      {!isCollapsed && (
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-1">
            <Typography
              variant="TSemibold16"
              className={cn(
                "truncate transition-colors text-[15px] tracking-tight font-bold",
                isActive ? "text-white" : "text-white/90",
              )}
            >
              {enrichedUser.name}
            </Typography>
            <Typography
              variant="TSemibold14"
              className={cn(
                "text-[10px] uppercase tracking-widest font-bold",
                isActive ? "text-white/60" : "text-gray-500",
              )}
            >
              {lastMsgTime}
            </Typography>
          </div>
          <div className="flex justify-between items-center">
            <Typography
              variant="TSemibold14"
              className={cn(
                "truncate text-[13px] leading-tight transition-colors font-medium",
                isActive
                  ? "text-white/80"
                  : conversation.unreadCount > 0
                    ? "text-gray-100 font-extrabold"
                    : "text-gray-500",
              )}
            >
              {lastMsgText}
            </Typography>
            {conversation.unreadCount > 0 && !isActive && (
              <div className="size-5 flex items-center justify-center bg-[#06B6D4] rounded-full text-[10px] text-white font-black shadow-lg shadow-cyan-500/30 ring-2 ring-white/10">
                {conversation.unreadCount}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatCard;
