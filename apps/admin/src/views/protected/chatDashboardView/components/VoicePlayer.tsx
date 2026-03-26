"use client";

import React, { useState, useRef, useMemo } from "react";
import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/shared/typography";
import { cn } from "@/lib/utils";

interface VoicePlayerProps {
  src: string;
  isMe: boolean;
  avatar?: string;
  name?: string;
}

const VoicePlayer: React.FC<VoicePlayerProps> = ({
  src,
  isMe,
  avatar,
  name,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const p =
        (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p);
    }
  };

  const onEnd = () => setIsPlaying(false);

  // Memoize bar heights so they don't change on every render
  const barHeights = useMemo(() => {
    return [...Array(24)].map(() => 20 + Math.random() * 80);
  }, []);

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-[24px] min-w-[280px] max-w-full shadow-2xl transition-all hover:bg-white/5 border border-white/5",
        isMe ? "bg-white/5" : "bg-[#1E1E24]",
      )}
    >
      <Button
        size="icon"
        onClick={togglePlay}
        className={cn(
          "size-10 rounded-full shrink-0 transition-all active:scale-90 shadow-lg",
          isMe
            ? "bg-white/10 text-white"
            : "bg-gradient-to-br from-[#06B6D4] to-[#4F46E5] text-white",
        )}
      >
        {isPlaying ? (
          <div className="flex gap-1">
            <div className="w-1.5 h-3.5 bg-white rounded-full animate-pulse" />
            <div className="w-1.5 h-3.5 bg-white rounded-full animate-pulse [animation-delay:-0.2s]" />
          </div>
        ) : (
          <div className="ml-1.5 border-y-[8px] border-y-transparent border-l-[12px] border-l-white" />
        )}
      </Button>
      <div className="flex-1 space-y-2">
        <div className="flex items-end gap-0.5 h-8">
          {barHeights.map((h, i) => (
            <div
              key={i}
              className={cn(
                "w-[2.5px] rounded-full transition-all duration-300",
                progress > (i / 24) * 100 ? "bg-cyan-400" : "bg-white/15",
              )}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="flex justify-between items-center px-1">
          <Typography
            variant="TMedium14"
            className="text-[10px] text-gray-400 font-mono tracking-tighter uppercase font-bold"
          >
            {audioRef.current
              ? formatTime(Math.floor(audioRef.current.currentTime))
              : "0:00"}
          </Typography>
          <Typography
            variant="TMedium14"
            className="text-[10px] text-gray-500 font-mono italic"
          >
            Voice Message
          </Typography>
        </div>
      </div>
      <div className="relative size-10 flex items-center justify-center">
        <img
          src={
            avatar ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${name || "User"}`
          }
          className="size-8 rounded-full border border-white/10 object-cover"
          alt=""
        />
        <Mic className="absolute -bottom-1 -right-1 size-4 p-0.5 bg-cyan-500 rounded-full text-white border-2 border-[#0F0F12]" />
      </div>
      <audio
        ref={audioRef}
        src={src}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnd}
        className="hidden"
      />
    </div>
  );
};

export default VoicePlayer;
