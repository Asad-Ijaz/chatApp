"use client";
import React, {
  useImperativeHandle,
  forwardRef,
  useEffect,
  useRef,
} from "react";
import { Typography } from "@/components/shared/typography";
import { MLPTimeIcon } from "@/components/shared/icons";
import { useStopwatch } from "react-timer-hook";

interface TimeTrackerProps {
  totalTime: number; // Total time in milliseconds
  initialConsumedTime?: number; // Initial consumed time in milliseconds (to resume from)
  onTimeUp?: () => void; // Callback when total time is reached
}

export interface TimeTrackerRef {
  getConsumedTime: () => number;
  stopTimer: () => void;
}

// Helper function to format milliseconds to HH:MM:SS
const formatTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const TimeTracker = forwardRef<TimeTrackerRef, TimeTrackerProps>(
  ({ totalTime, initialConsumedTime = 0, onTimeUp }, ref) => {
    // Use stopwatch hook - it counts up from 0
    const { seconds, minutes, hours, isRunning, pause } = useStopwatch({
      autoStart: true, // Start automatically when component mounts
    });

    // Ensure onTimeUp is called only once per mount
    const hasFiredTimeUpRef = useRef(false);

    // Calculate consumed time in milliseconds (adds initial consumed time to current elapsed time)
    const getConsumedTime = () => {
      const totalSeconds = hours * 3600 + minutes * 60 + seconds;
      const currentElapsedMs = totalSeconds * 1000;
      const totalConsumedMs = initialConsumedTime + currentElapsedMs;

      // Don't exceed totalTime
      return Math.min(totalConsumedMs, totalTime);
    };

    // Convert stopwatch time to milliseconds for display (includes initial consumed time)
    const getElapsedMs = () => {
      const totalSeconds = hours * 3600 + minutes * 60 + seconds;
      const currentElapsedMs = totalSeconds * 1000;
      return initialConsumedTime + currentElapsedMs;
    };

    // Stop when reached totalTime and notify parent once
    useEffect(() => {
      if (isRunning && totalTime > 0) {
        const consumed = getConsumedTime();
        if (consumed >= totalTime) {
          pause();
          if (!hasFiredTimeUpRef.current) {
            hasFiredTimeUpRef.current = true;
            onTimeUp?.();
          }
        }
      }
    }, [
      hours,
      minutes,
      seconds,
      totalTime,
      initialConsumedTime,
      isRunning,
      pause,
    ]);

    // Expose methods to parent via ref
    useImperativeHandle(ref, () => ({
      getConsumedTime: () => {
        return getConsumedTime();
      },
      stopTimer: () => {
        pause();
      },
    }));

    // Format display time from elapsed milliseconds (starts at 00:00:00)
    const displayTime = formatTime(getElapsedMs());

    return (
      <div className="flex flex-col  gap-[10px]   w-auto  ">
        <div className="!bg-card border border-grey   !min-w-[137px] h-[38px] rounded-[20px] px-[5px] justify-center flex items-center gap-[8px]">
          <div className="flex items-center gap-[8px]">
            <MLPTimeIcon color="#000" className="!size-6" />
            <Typography
              variant="TMedium18"
              className="pt-[2px] !font-acorn lg:flex-1"
            >
              {displayTime}
            </Typography>
          </div>
        </div>
      </div>
    );
  },
);

TimeTracker.displayName = "TimeTracker";

export default TimeTracker;
