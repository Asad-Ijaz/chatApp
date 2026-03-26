import ModelBox from "@/components/shared/modelBox";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import React from "react";

// Helper function to format milliseconds to HH:MM:SS
const formatTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const WarningModel = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  sessionId,
  onSubmitLeave,
  onSubmitEndExam,
  consumedTimeMs,
  processing,
  terminateSessionProcessing,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  sessionId: string;
  onSubmitLeave: (sessionId: string, data: any) => void;
  onSubmitEndExam: (sessionId: string, data: any) => void;
  consumedTimeMs?: number; // Consumed time in milliseconds (optional)
  processing: boolean;
  terminateSessionProcessing: boolean;
}) => {
  // Format consumed time for display
  const formattedTime = consumedTimeMs
    ? formatTime(consumedTimeMs)
    : "00:00:00";

  return (
    <ModelBox open={open} onClose={onClose} title={title || " "}>
      <div className="flex flex-col gap-5">
        <div className="flex justify-center mb-2">
          <AlertTriangle className="h-12 w-12 text-amber-500" />
        </div>
        <Typography variant="TMedium18" className="text-center">
          {message ||
            "You have an active exam session. Please end the session before leaving"}
        </Typography>
        {consumedTimeMs !== undefined && consumedTimeMs > 0 && (
          <div className="flex justify-center items-center gap-2 mt-2">
            <Typography
              variant="TMedium16"
              className="text-center text-gray-600"
            >
              Time consumed:{" "}
              <span className="font-semibold text-gray-900">
                {formattedTime}
              </span>
            </Typography>
          </div>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] w-full gap-[10px] mt-10">
          <Button
            loading={processing}
            disabled={processing}
            loadingColor="#0A2E6D"
            onClick={() =>
              onSubmitLeave(sessionId, { consumedTimeMs: consumedTimeMs || 0 })
            }
            variant="outline"
            className="!min-w-full pt-[2px] w-full"
          >
            Leave for now
          </Button>
          <Button
            loading={terminateSessionProcessing}
            disabled={terminateSessionProcessing}
            onClick={() =>
              onSubmitEndExam(sessionId, {
                consumedTimeMs: consumedTimeMs || 0,
              })
            }
            className="!min-w-full pt-[2px] w-full"
          >
            End Exam & See Results
          </Button>
        </div>
      </div>
    </ModelBox>
  );
};

export default WarningModel;
