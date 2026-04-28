"use client";

import { PhoneOff, Phone, Video as VideoIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/shared/typography";

export function OutgoingVideoRingPanel({
  peerName,
  onCancel,
  isStarting,
}: {
  peerName: string;
  onCancel: () => void;
  isStarting?: boolean;
}) {
  return (
    <div className="absolute inset-0 z-[104] flex items-center justify-center p-6 pointer-events-none">
      <div className="w-full max-w-md pointer-events-auto rounded-[28px] border border-white/10 bg-[#16161c]/98 backdrop-blur-xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] p-8 flex flex-col items-center text-center animate-in zoom-in duration-300">
        {isStarting ? (
          <>
            <Loader2 className="size-12 text-cyan-400 animate-spin mb-6" />
            <Typography variant="TSemibold18" className="text-white mb-2">
              Starting call…
            </Typography>
          </>
        ) : (
          <>
            <div className="relative mb-8">
              <span className="absolute inset-0 rounded-full bg-cyan-500/20 animate-ping scale-125" />
              <div className="relative flex size-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-[#06B6D4] to-[#4F46E5] shadow-xl shadow-cyan-500/20">
                <VideoIcon className="size-10 text-white" />
              </div>
            </div>
            <Typography
              variant="TSemibold20"
              className="text-white font-acorn mb-1"
            >
              Calling {peerName}
            </Typography>
            <Typography variant="TRegular14" className="text-gray-500 mb-8">
              Waiting for them to answer…
            </Typography>
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 gap-2 h-11 px-8"
              onClick={onCancel}
            >
              <PhoneOff className="size-4" />
              Cancel
            </Button>
          </>
        )}
      </div>
      <div
        className="absolute inset-0 bg-[#0F0F12]/80 backdrop-blur-sm -z-10 pointer-events-auto"
        onClick={onCancel}
        aria-hidden
      />
    </div>
  );
}

export function IncomingVideoRingPanel({
  callerName,
  onAccept,
  onDecline,
  isConnecting,
}: {
  callerName: string;
  onAccept: () => void;
  onDecline: () => void;
  isConnecting?: boolean;
}) {
  return (
    <div className="absolute inset-0 z-[106] flex items-center justify-center p-6 pointer-events-none">
      <div className="w-full max-w-md pointer-events-auto rounded-[28px] border border-cyan-500/25 bg-[#141418]/98 backdrop-blur-xl shadow-[0_30px_60px_rgba(0,0,0,0.65)] p-8 flex flex-col items-center text-center animate-in zoom-in duration-300">
        <div className="mb-8 flex size-28 items-center justify-center rounded-[50%] bg-gradient-to-tr from-emerald-500/20 to-cyan-500/20 ring-4 ring-green-400/40">
          <div className="flex size-[4.75rem] items-center justify-center rounded-full bg-black/60">
            <Phone className="size-10 text-emerald-400 animate-bounce [animation-duration:1.25s]" />
          </div>
        </div>
        <Typography
          variant="TSemibold14"
          className="text-gray-500 uppercase tracking-widest mb-2"
        >
          Incoming video call
        </Typography>
        <Typography
          variant="TSemibold36"
          className="text-white font-acorn mb-8 tracking-tight text-2xl sm:text-4xl"
        >
          {callerName}
        </Typography>

        <div className="flex gap-6 w-full justify-center items-center">
          <Button
            type="button"
            className="rounded-full size-14 bg-red-600 hover:bg-red-500 shrink-0 p-0"
            onClick={onDecline}
            disabled={isConnecting}
          >
            <PhoneOff className="size-6 text-white" />
          </Button>
          <Button
            type="button"
            className="rounded-full size-14 bg-emerald-600 hover:bg-emerald-500 shrink-0 p-0"
            onClick={onAccept}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <Loader2 className="size-6 animate-spin text-white" />
            ) : (
              <VideoIcon className="size-6 text-white" />
            )}
          </Button>
        </div>
      </div>
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-md -z-10 pointer-events-auto"
        aria-hidden
      />
    </div>
  );
}
