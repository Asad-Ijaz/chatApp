"use client";

import React, { useMemo, useCallback } from "react";
import {
  MeetingProvider,
  useMeeting,
  VideoPlayer,
  AudioPlayer,
} from "@videosdk.live/react-sdk";
import {
  X,
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/shared/typography";
import { cn } from "@/lib/utils";

export type SessionPayload = { token: string; meetingId: string };

function MeetingCallInner({
  peerDisplayName,
  onDismiss,
}: {
  peerDisplayName: string;
  onDismiss: () => void;
}) {
  const {
    leave,
    toggleMic,
    toggleWebcam,
    localMicOn,
    localWebcamOn,
    localParticipant,
    participants,
    isMeetingJoined,
  } = useMeeting({
    onMeetingLeft: () => {
      onDismiss();
    },
  });

  const remoteIds = useMemo(() => {
    const lp = localParticipant?.id;
    return [...participants.keys()].filter((id) => id !== lp);
  }, [participants, localParticipant?.id]);

  const handleLeave = useCallback(() => {
    if (!isMeetingJoined) {
      onDismiss();
      return;
    }
    leave();
  }, [isMeetingJoined, leave, onDismiss]);

  const localId = localParticipant?.id ?? null;
  const hasRemoteVisual = remoteIds.length > 0;

  return (
    <>
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0">
        <div>
          <Typography variant="TSemibold18" className="text-white font-acorn">
            Video call
          </Typography>
          <Typography variant="TRegular14" className="text-gray-500 mt-0.5">
            {peerDisplayName}
          </Typography>
        </div>
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={handleLeave}
          className="rounded-full border-transparent text-gray-400 hover:text-white hover:bg-white/5"
          aria-label="Close"
        >
          <X className="size-5" />
        </Button>
      </div>

      <div className="p-4 sm:p-6 flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex flex-col flex-1 min-h-[280px] md:min-h-[360px]">
          {!isMeetingJoined ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16">
              <Loader2 className="size-12 animate-spin text-cyan-400" />
              <Typography variant="TRegular14" className="text-gray-400">
                Connecting…
              </Typography>
            </div>
          ) : (
            <div className="relative flex-1 rounded-2xl overflow-hidden bg-black border border-white/10 min-h-0">
              <div className="absolute inset-0">
                {!hasRemoteVisual ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#15151a] to-black">
                    <div className="size-28 rounded-[2rem] bg-white/10 flex items-center justify-center ring-4 ring-white/5">
                      <Typography
                        variant="TSemibold36"
                        className="text-white font-acorn uppercase"
                      >
                        {peerDisplayName.slice(0, 2)}
                      </Typography>
                    </div>
                    <Typography variant="TRegular14" className="text-gray-400">
                      Waiting for {peerDisplayName}…
                    </Typography>
                  </div>
                ) : (
                  remoteIds.map((pid) => (
                    <div key={pid} className="absolute inset-0">
                      <VideoPlayer
                        participantId={pid}
                        className="h-full !min-h-[240px]"
                      />
                      <AudioPlayer participantId={pid} />
                    </div>
                  ))
                )}
              </div>

              {localId ? (
                <div
                  className={cn(
                    "absolute z-10 overflow-hidden rounded-xl bg-black border-2 border-white/25 shadow-xl",
                    "bottom-5 right-5 w-[32%] max-w-[220px] min-w-[140px] aspect-video",
                  )}
                >
                  <VideoPlayer participantId={localId} className="h-full" />
                </div>
              ) : null}
            </div>
          )}
        </div>

        {isMeetingJoined && (
          <div className="flex items-center justify-center gap-3 mt-5 shrink-0 pt-2">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="rounded-full border-white/10 bg-white/5 text-white hover:bg-white/10 size-11"
              onClick={() => toggleMic()}
              title={localMicOn ? "Mute" : "Unmute"}
            >
              {localMicOn ? (
                <Mic className="size-5" />
              ) : (
                <MicOff className="size-5" />
              )}
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="rounded-full border-white/10 bg-white/5 text-white hover:bg-white/10 size-11"
              onClick={() => toggleWebcam()}
              title={localWebcamOn ? "Camera off" : "Camera on"}
            >
              {localWebcamOn ? (
                <Video className="size-5" />
              ) : (
                <VideoOff className="size-5" />
              )}
            </Button>
            <Button
              type="button"
              className="rounded-full px-8 h-11 bg-red-600/90 hover:bg-red-600 text-white gap-2"
              onClick={handleLeave}
            >
              <PhoneOff className="size-4" />
              End
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

export default function VideoCallOverlay({
  session,
  onClose,
  peerDisplayName,
  localDisplayName,
}: {
  session: SessionPayload;
  onClose: () => void;
  peerDisplayName: string;
  localDisplayName: string;
}) {
  return (
    <div className="absolute inset-0 z-[110] flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-300 pointer-events-none">
      <div
        className={cn(
          "w-full max-w-5xl relative z-20 pointer-events-auto animate-in zoom-in duration-300",
          "rounded-[28px] border border-white/10 bg-[#1E1E24] shadow-[0_30px_60px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col max-h-[92vh]",
        )}
      >
        <MeetingProvider
          token={session.token}
          joinWithoutUserInteraction
          config={{
            meetingId: session.meetingId,
            name: localDisplayName || "Participant",
            micEnabled: true,
            webcamEnabled: true,
            multiStream: false,
            debugMode: false,
          }}
        >
          <MeetingCallInner
            peerDisplayName={peerDisplayName}
            onDismiss={onClose}
          />
        </MeetingProvider>
      </div>

      <div className="absolute inset-0 bg-[#0F0F12]/85 backdrop-blur-[8px] -z-10 pointer-events-none" />
    </div>
  );
}
