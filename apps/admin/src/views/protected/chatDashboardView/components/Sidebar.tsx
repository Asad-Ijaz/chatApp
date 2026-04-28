"use client";

import React from "react";
import {
  Search,
  Plus,
  User as UserIcon,
  Loader2,
  LogOut,
  Info,
  Mic,
} from "lucide-react";
import { Typography } from "@/components/shared/typography";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Contact } from "../types";
import { useAuth } from "../../../../lib/hooks/authHook";
import { useUsers } from "../../../../lib/hooks/userHook";
import { signoutHandler } from "../../../../components/shared/signoutHandler";
import { formatDate } from "../../../../lib/utils/helperFunction";
import ChatCard from "../../../../components/shared/ChatCard";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  users: any[];
  userConversations: any[];
  isLoading: boolean;
  activeChatId: string | null;
  onConversation: (contact: any) => void;
  setShowContactsList: (value: boolean) => void;
  onlineUsers: string[];
  isHidden?: boolean;
  onSTTClick?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
  searchQuery,
  setSearchQuery,
  users,
  userConversations,
  isLoading,
  activeChatId,
  onConversation,
  setShowContactsList,
  onlineUsers,
  isHidden,
  onSTTClick,
}) => {
  const { user } = useAuth();
  const { handleSignOut } = signoutHandler();

  const filteredUsers = React.useMemo(() => {
    return users?.filter((contact: any) => {
      const matchesSearch =
        contact.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchQuery.toLowerCase());
      return contact._id !== user?.id && matchesSearch;
    });
  }, [users, user?.id, searchQuery]);

  return (
    <div
      className={cn(
        "flex flex-col border-r border-white/5 bg-[#0F0F12] transition-all duration-500",
        isCollapsed ? "w-[80px]" : "w-full lg:w-[400px]",
        isHidden && "hidden lg:flex",
      )}
    >
      {/* Top Banner / Search */}
      <div className="p-6 pb-2 space-y-6 pt-10">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <Typography variant="TSemibold24" className="text-white font-acorn tracking-tight">
              Messages
            </Typography>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={onSTTClick}
              title="Dictate Message"
              className={cn(
                "rounded-full bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border-transparent transition-all hover:scale-110 active:scale-95",
                isCollapsed && "hidden",
              )}
            >
              <Mic className="size-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowContactsList(true)}
              className={cn(
                "rounded-full bg-gradient-to-tr from-[#06B6D4] to-[#4F46E5] hover:from-[#0891B2] hover:to-[#4338CA] border-transparent transition-all hover:scale-110 active:scale-95 shadow-lg shadow-cyan-500/30",
              )}
            >
              <Plus className="size-5 text-white" />
            </Button>
            <Button
              
              size="icon"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className={cn(
                "rounded-full bg-white/5 hover:bg-white/10 text-gray-400",
                isCollapsed && "rotate-45",
              )}
            >
              <Search className="size-5 transition-transform" />
            </Button>
          </div>
        </div>

        {!isCollapsed && (
          <div className="relative group">
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#1E1E24] border-transparent text-white placeholder:text-gray-500 rounded-2xl pl-10 h-12 focus:bg-[#25252E] focus:border-cyan-500/30 transition-all font-ttCommons"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-500 group-focus-within:text-cyan-400 transition-colors" />
          </div>
        )}
      </div>

      {/* "In the Air" Horizontal Contacts */}
      {!isCollapsed && (
        <div className="px-6 py-4">
          <Typography
            variant="TSemibold14"
            className="text-gray-500 mb-4 px-1 uppercase tracking-widest text-[10px] font-bold"
          >
            Online Now
          </Typography>
          <div className="flex items-center gap-5 overflow-x-auto pb-4 no-scrollbar">
            {users
              ?.filter((u) => u._id !== user?.id && onlineUsers.includes(u._id))
              .map((contact: any) => {
                return (
                  <div
                    key={contact._id}
                    onClick={() => onConversation(contact)}
                    className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group"
                  >
                    <div className="relative">
                      <div
                        className={cn(
                          "size-14 rounded-[20px] p-0.5 transition-all duration-500 bg-gradient-to-tr from-[#06B6D4] to-[#4F46E5] group-hover:scale-110 shadow-lg shadow-cyan-500/20",
                        )}
                      >
                        <div className="size-full rounded-[18px] overflow-hidden border-2 border-[#0F0F12]">
                          <img
                            src={
                              contact.image ||
                              `https://api.dicebear.com/7.x/avataaars/svg?seed=${contact.name}`
                            }
                            alt={contact.name}
                            className="size-full object-cover transition-all"
                          />
                        </div>
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 size-4 bg-green-500 rounded-full border-2 border-[#0F0F12] shadow-[0_0_10px_rgba(34,197,94,0.4)] ring-1 ring-white/5" />
                    </div>
                    <Typography
                      variant="TSemibold14"
                      className="text-[11px] text-gray-500 truncate w-14 text-center font-bold group-hover:text-cyan-400 transition-colors"
                    >
                      {contact.name.split(" ")[0]}
                    </Typography>
                  </div>
                );
              })}
            {users?.filter(
              (u) => u._id !== user?.id && onlineUsers.includes(u._id),
            ).length === 0 && (
              <div className="flex items-center justify-center w-full py-4 bg-white/5 rounded-2xl border border-dashed border-white/5">
                <Typography
                  variant="TSemibold14"
                  className="text-gray-500 text-[11px]"
                >
                  All contacts are offline
                </Typography>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Chats List */}
      <div className="flex-1 overflow-y-auto px-3 pb-6 custom-scrollbar mt-2">
        {!isCollapsed && (
          <Typography
            variant="TSemibold14"
            className="text-gray-500 mb-4 px-4 uppercase tracking-widest text-[10px] font-bold"
          >
            Recent Chats
          </Typography>
        )}
        <div className="space-y-1">
          {isLoading ? (
            <div className="flex items-center justify-center h-full py-10">
              <Loader2 className="size-5 text-cyan-500 animate-spin" />
            </div>
          ) : userConversations.length > 0 ? (
            userConversations.map((conv: any) => {
              // Identify the contact we are talking to
              const otherParticipant =
                conv.participants?.find((p: any) => p._id !== user?.id) ||
                conv.participants?.[0];
              if (!otherParticipant) return null;

              // Enriched user data if available in the 'users' list (for images etc)
              const enrichedUser =
                users?.find((u) => u._id === otherParticipant._id) ||
                otherParticipant;

              const isActive = activeChatId === otherParticipant._id;
              const isOnline = onlineUsers.includes(otherParticipant._id);

              const lastMsgText = conv.lastMessage?.text || "New conversation";
              const lastMsgTime = formatDate(
                conv.lastMessage?.createdAt,
                "chat",
              );
// are you listening me 
              return (
                <ChatCard
                  key={conv._id}
                  conversation={conv}
                  isActive={isActive}
                  isOnline={isOnline}
                  onSelect={onConversation}
                  isCollapsed={isCollapsed}
                  enrichedUser={enrichedUser}
                  lastMsgText={lastMsgText}
                  lastMsgTime={lastMsgTime}
                />
              );
            })
          ) : (
            !isCollapsed && (
              <div className="flex flex-col items-center justify-center py-5 px-6 text-center">
                <div className="size-16 rounded-3xl bg-white/5 flex items-center justify-center mb-4 border border-white/5">
                  <UserIcon className="size-8 text-gray-600" />
                </div>
                <Typography variant="TSemibold16" className="text-gray-500">
                  No active chats
                </Typography>
                <Typography
                  variant="TRegular14"
                  className="text-gray-600 mt-1 max-w-[200px]"
                >
                  Select someone from the top list to start a conversation
                </Typography>
              </div>
            )
          )}
        </div>
      </div>

      {/* Bottom User Section */}
      <div className="p-6 border-t border-white/5 bg-white/5">
        <div
          className={cn(
            "flex items-center gap-4 p-3 rounded-2xl bg-[#1E1E24] border border-white/5 shadow-xl transition-all hover:shadow-2xl cursor-pointer",
            isCollapsed && "justify-center p-2",
          )}
        >
          <div className="size-10 rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#4F46E5] flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/20">
            <UserIcon className="size-5 text-white" />
          </div>
          {!isCollapsed && (
            <>
              <div className="flex-1 min-w-0">
                <Typography
                  variant="TSemibold14"
                  className="text-white truncate"
                >
                  {user?.name || "Unknown User"}
                </Typography>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="size-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                  <Typography
                    variant="TSemibold14"
                    className="text-gray-400 text-[10px] uppercase tracking-widest font-bold"
                  >
                    Active
                  </Typography>
                </div>
              </div>
              <Button
                 
                size="icon"
                onClick={handleSignOut}
                className="text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full size-10 transition-colors"
              >
                <LogOut className="size-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
