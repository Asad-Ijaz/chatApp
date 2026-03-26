"use client";

import React from "react";
import { X, Image as ImageIcon } from "lucide-react";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";

import { Contact } from "../types";

interface InfoPanelProps {
  activeChat: Contact;
  setShowInfo: (value: boolean) => void;
  onlineUsers: string[];
}

const InfoPanel: React.FC<InfoPanelProps> = ({ activeChat, setShowInfo, onlineUsers }) => {
  return (
    <div className="fixed inset-0 lg:relative lg:inset-auto z-[60] lg:z-0 flex justify-end">
      {/* Backdrop for mobile */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"
        onClick={() => setShowInfo(false)}
      />

      <div className="relative w-[85%] sm:w-[320px] lg:w-[320px] border-l border-white/5 flex flex-col items-center bg-[#0F0F12] animate-in slide-in-from-right duration-500 h-full">
        
        {/* Close Button */}
        <div className="w-full flex justify-end p-4">
          <Button
            
            size="icon"
            className="size-9 lg:size-10 rounded-full hover:bg-white/5"
            onClick={() => setShowInfo(false)}
          >
            <X className="size-5 text-gray-500" />
          </Button>
        </div>

        {/* Profile */}
        <div className="px-8 flex flex-col items-center text-center space-y-4 pt-4">
          <div className="relative">
            <div className="size-24 rounded-[32px] overflow-hidden shadow-2xl border-4 border-[#1E1E24] mb-2 bg-[#1E1E24] p-1">
              <img
                src={activeChat.image}
                className="size-full object-cover rounded-[24px]"
                alt={activeChat.name}
              />
            </div>
            {activeChat?._id && onlineUsers.includes(activeChat._id) && (
              <span className="absolute bottom-3 right-1 size-5 bg-green-500 border-4 border-[#0F0F12] rounded-full shadow-[0_0_15px_rgba(34,197,94,0.6)]" />
            )}
          </div>

          <div>
            <Typography variant="TSemibold20" className="text-white font-acorn tracking-tight">
              {activeChat.name}
            </Typography>
            <Typography variant="TRegular14" className="text-gray-500 font-medium tracking-wide">
              {activeChat.role || "Member"}
            </Typography>
          </div>

          <div className="flex gap-4 w-full justify-center">
            <div className="flex-1 p-3 bg-white/5 rounded-2xl shadow-xl space-y-1 border border-white/5">
              <Typography variant="TSemibold14" className="text-white">
                12
              </Typography>
              <Typography
                variant="TRegularCaption"
                className="text-gray-500 text-[10px] uppercase font-bold tracking-widest"
              >
                Files
              </Typography>
            </div>

            <div className="flex-1 p-3 bg-white/5 rounded-2xl shadow-xl space-y-1 border border-white/5">
              <Typography variant="TSemibold14" className="text-white">
                142
              </Typography>
              <Typography
                variant="TRegularCaption"
                className="text-gray-500 text-[10px] uppercase font-bold tracking-widest"
              >
                Photos
              </Typography>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="w-full mt-10 px-8 flex-1 overflow-y-auto custom-scrollbar">
          <Typography variant="TSemibold16" className="text-white mb-6 border-b border-white/5 pb-2">
            Contact Details
          </Typography>

          <div className="space-y-6">
            <div className="space-y-1">
              <Typography
                variant="TMedium14"
                className="text-gray-600 uppercase text-[10px] tracking-widest font-bold"
              >
                Email
              </Typography>
              <Typography variant="TMedium14" className="text-gray-200 break-all font-ttCommons">
                {activeChat.email}
              </Typography>
            </div>

            <div className="space-y-1">
              <Typography
                variant="TMedium14"
                className="text-gray-600 uppercase text-[10px] tracking-widest font-bold"
              >
                Phone
              </Typography>
              <Typography variant="TMedium14" className="text-gray-200 font-ttCommons">
                {activeChat.phone || "Not shared"}
              </Typography>
            </div>

            {/* Shared Media */}
            <div className="space-y-4 pt-4 pb-8">
              <Typography variant="TSemibold16" className="text-white border-b border-white/5 pb-2">
                Shared Media
              </Typography>

              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="aspect-square rounded-2xl bg-[#1E1E24] border border-white/5 p-1 transition-all hover:scale-105 cursor-pointer shadow-xl"
                  >
                    <div className="size-full bg-white/5 rounded-xl flex items-center justify-center">
                      <ImageIcon className="size-5 text-gray-700" />
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="outline"
                className="w-full rounded-2xl border-white/10 hover:border-white/20 hover:bg-white/5 font-bold text-gray-400 text-[12px] uppercase tracking-widest h-11"
              >
                View Library
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InfoPanel;