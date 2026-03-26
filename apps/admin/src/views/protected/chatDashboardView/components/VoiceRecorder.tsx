"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ReactMediaRecorder } from "react-media-recorder";
import { Trash2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/shared/typography";

interface VoiceRecorderProps {
  onSend: (file: File) => void;
  onCancel: () => void;
  isRecording: boolean;
  setIsRecording: (val: boolean) => void;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onSend,
  onCancel,
  isRecording,
  setIsRecording,
}) => {
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isCancelledRef = useRef(false);

  useEffect(() => {
    if (isRecording) {
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const barHeights = useMemo(
    () => [...Array(30)].map(() => 10 + Math.random() * 80),
    [],
  );

  return (
    <ReactMediaRecorder
      audio
      onStop={(blobUrl, blob) => {
        if (blob && !isCancelledRef.current) {
          const audioFile = new File(
            [blob],
            `voice-message-${Date.now()}.webm`,
            {
              type: "audio/webm",
            },
          );
          onSend(audioFile);
        }
      }}
      render={({ status, startRecording, stopRecording, clearBlobUrl }) => {
        // We can use a Child component or just handle the effect in the parent since status comes from here
        // But to be safe with hooks, we shouldn't use useEffect here.
        // Instead, we can use a small internal component that receives these as props.
        return (
          <VoiceRecorderUI
            status={status}
            startRecording={startRecording}
            stopRecording={stopRecording}
            clearBlobUrl={clearBlobUrl}
            isRecording={isRecording}
            setIsRecording={setIsRecording}
            recordingTime={recordingTime}
            formatTime={formatTime}
            barHeights={barHeights}
            handleCancel={onCancel}
            isCancelledRef={isCancelledRef}
          />
        );
      }}
    />
  );
};

interface VoiceRecorderUIProps {
  status: string;
  startRecording: () => void;
  stopRecording: () => void;
  clearBlobUrl: () => void;
  isRecording: boolean;
  setIsRecording: (val: boolean) => void;
  recordingTime: number;
  formatTime: (s: number) => string;
  barHeights: number[];
  handleCancel: () => void;
  isCancelledRef: React.MutableRefObject<boolean>;
}

const VoiceRecorderUI: React.FC<VoiceRecorderUIProps> = ({
  status,
  startRecording,
  stopRecording,
  clearBlobUrl,
  isRecording,
  setIsRecording,
  recordingTime,
  formatTime,
  barHeights,
  handleCancel,
  isCancelledRef,
}) => {
  useEffect(() => {
    if (isRecording && status === "idle") {
      isCancelledRef.current = false;
      startRecording();
    }
  }, [isRecording, status, startRecording, isCancelledRef]);

  const onSendFull = () => {
    isCancelledRef.current = false;
    setIsRecording(false);
    stopRecording();
    clearBlobUrl();
  };

  const onCancelFull = () => {
    isCancelledRef.current = true;
    setIsRecording(false);
    handleCancel();
    stopRecording();
    clearBlobUrl();
  };

  return (
    <div className="flex flex-1 items-center gap-4 px-4 animate-in slide-in-from-right duration-500 bg-[#0F0F12] h-full rounded-[24px]">
      <div className="flex items-center gap-2 shrink-0">
        <div className="size-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.8)]" />
        <Typography
          variant="TSemibold14"
          className="text-white font-mono tabular-nums text-lg font-black"
        >
          {formatTime(recordingTime)}
        </Typography>
      </div>

      <div className="flex-1 flex items-center justify-center gap-1.5 overflow-hidden">
        {barHeights.map((h, i) => (
          <div
            key={i}
            className="w-1 bg-[#4F46E5] rounded-full animate-pulse shrink-0"
            style={{
              height: `${h}%`,
              animationDelay: `${i * 30}ms`,
            }}
          />
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Typography
          variant="TMedium14"
          className="text-gray-500 text-[11px] uppercase tracking-widest font-black animate-pulse whitespace-nowrap hidden lg:block"
        >
          Slide to cancel
        </Typography>
        <Button
          size="icon"
          onClick={onCancelFull}
          className="size-10 rounded-full hover:bg-red-500/10 text-red-500 transition-colors"
        >
          <Trash2 className="size-5" />
        </Button>
        <Button
          onClick={onSendFull}
          className="bg-gradient-to-br from-[#06B6D4] to-[#4F46E5] text-white size-12 rounded-full shadow-2xl shadow-cyan-500/30 scale-100 hover:scale-110 active:scale-95 transition-all ring-4 ring-white/5"
        >
          <Send className="size-5" />
        </Button>
      </div>
    </div>
  );
};

export default VoiceRecorder;
