import { useEffect, useRef } from "react";
import { socket } from "../config/socket";

export type VideoIncomingPayload = {
  callId: string;
  fromUserId: string;
  fromUserName: string;
  meetingId: string;
};

export function useVideoCallSignaling(handlers: {
  onIncoming?: (payload: VideoIncomingPayload) => void;
  onAccepted?: (payload: { callId: string }) => void;
  onRejected?: (payload: { callId: string }) => void;
  onCancelled?: (payload: { callId: string }) => void;
}) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    const incoming = (p: VideoIncomingPayload) => ref.current.onIncoming?.(p);
    const accepted = (p: { callId: string }) => ref.current.onAccepted?.(p);
    const rejected = (p: { callId: string }) => ref.current.onRejected?.(p);
    const cancelled = (p: { callId: string }) => ref.current.onCancelled?.(p);

    socket.on("video_call_incoming", incoming);
    socket.on("video_call_accepted", accepted);
    socket.on("video_call_rejected", rejected);
    socket.on("video_call_cancelled", cancelled);

    return () => {
      socket.off("video_call_incoming", incoming);
      socket.off("video_call_accepted", accepted);
      socket.off("video_call_rejected", rejected);
      socket.off("video_call_cancelled", cancelled);
    };
  }, []);
}
