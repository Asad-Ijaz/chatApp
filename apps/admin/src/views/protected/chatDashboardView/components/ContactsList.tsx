"use client";

import React from "react";
import { Search, X, User as UserIcon, Loader2 } from "lucide-react";
import { Typography } from "@/components/shared/typography";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ContactsListProps {
  users: any[];
  isLoading: boolean;
  onSelect: (user: any) => void;
  onClose: () => void;
  onlineUsers: string[];
}

const ContactsList: React.FC<ContactsListProps> = ({
  users,
  isLoading,
  onSelect,
  onClose,
  onlineUsers,
}) => {
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    return users?.filter(
      (u) =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [users, search]);

  return (
    <div className="w-full h-full bg-[#0F0F12]/95 backdrop-blur-3xl flex flex-col shadow-[0_32px_100px_rgba(0,0,0,0.6)] border border-white/10 overflow-hidden rounded-[40px] relative z-50">
      {/* Header */}
      <div className="p-8 pb-8 bg-gradient-to-br from-[#06B6D4] to-[#4F46E5] text-white shrink-0 shadow-2xl relative overflow-hidden">
        {/* Abstract shapes for premium feel */}
        <div className="absolute top-0 right-0 size-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
        <div className="absolute bottom-0 left-0 size-24 bg-cyan-500/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl" />

        <div className="flex items-center justify-between mb-8 relative z-10">
          <div className="flex items-center gap-4">
            <div className="size-10 rounded-2xl bg-white/10 flex items-center justify-center shadow-xl">
              <UserIcon className="size-5 text-cyan-50" />
            </div>
            <Typography
              variant="TSemibold24"
              className="font-acorn tracking-tight"
            >
              Address Book
            </Typography>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full hover:bg-white/10 text-white size-10 transition-colors"
          >
            <X className="size-5" />
          </Button>
        </div>

        <div className="relative group z-10">
          <Input
            placeholder="Search name or group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-black/20 border-white/10 text-white placeholder:text-white/30 rounded-2xl pl-11 h-13 focus:bg-black/30 focus:border-cyan-400/50 transition-all font-ttCommons text-base shadow-inner"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-white/30 group-focus-within:text-cyan-300 transition-colors" />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-8 custom-scrollbar bg-[#0F0F12]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="relative">
              <div className="size-16 rounded-full border-4 border-cyan-500/10 border-t-[#06B6D4] animate-spin" />
              <Loader2 className="absolute inset-0 m-auto size-6 text-[#06B6D4]/20 animate-pulse" />
            </div>
            <Typography
              variant="TSemibold14"
              className="text-gray-600 uppercase tracking-[0.2em] font-bold text-[11px]"
            >
              Discovering contacts...
            </Typography>
          </div>
        ) : filtered && filtered.length > 0 ? (
          <div className="space-y-3 px-2">
            {filtered.map((user) => {
              const isOnline = onlineUsers.includes(user._id);
              return (
                <div
                  key={user._id}
                  onClick={() => onSelect(user)}
                  className="flex items-center gap-4 p-4 rounded-[28px] cursor-pointer hover:bg-white/5 active:scale-[0.98] transition-all group border border-transparent hover:border-white/5 shadow-xl hover:shadow-black/40"
                >
                  <div className="relative shrink-0">
                    <div className="size-16 rounded-[24px] overflow-hidden border-2 border-[#1E1E24] shadow-2xl transition-all duration-500 group-hover:scale-105 group-hover:rotate-2 group-hover:border-cyan-500/30">
                      <img
                        src={
                          user.image ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`
                        }
                        alt={user.name}
                        className="size-full object-cover"
                      />
                    </div>
                    {isOnline && (
                      <div className="absolute -bottom-1 -right-1 size-5 bg-green-500 rounded-full border-[3px] border-[#0F0F12] shadow-[0_0_10px_rgba(34,197,94,0.6)] ring-1 ring-white/5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Typography
                      variant="TSemibold18"
                      className="text-white truncate mb-0.5 group-hover:text-cyan-400 transition-colors tracking-tight font-bold"
                    >
                      {user.name}
                    </Typography>
                    <Typography
                      variant="TRegular16"
                      className="text-gray-500 truncate text-[13px] font-medium font-ttCommons"
                    >
                      {user.email}
                    </Typography>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 px-10 text-center">
            <div className="size-20 rounded-[32px] bg-white/5 flex items-center justify-center mb-6 shadow-2xl border border-white/5">
              <Search className="size-8 text-cyan-500/40" />
            </div>
            <Typography variant="TSemibold20" className="text-white">No results found</Typography>
            <Typography variant="TRegular16" className="mt-2 text-[14px] text-gray-500 max-w-[240px]">
              We couldn't find any contacts matching your search.
            </Typography>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-6 border-t border-white/5 bg-white/5">
        <Typography
          variant="TSemibold14"
          className="text-center text-gray-600 text-[11px] uppercase tracking-widest font-bold"
        >
          Secure End-to-End Encryption Enabled
        </Typography>
      </div>
    </div>
  );
};

export default ContactsList;
