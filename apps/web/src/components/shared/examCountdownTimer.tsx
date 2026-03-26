"use client";
import React, { useState, useEffect } from "react";
import { Typography } from "@repo/ui/components/shared/typography";

interface ExamCountdownTimerProps {
  examDate: Date;
  examName: string;
}

const ExamCountdownTimer: React.FC<ExamCountdownTimerProps> = ({
  examDate,
  examName,
}) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const target = new Date(examDate);

      // Set time to end of day (23:59:59) for the exam date
      target.setHours(23, 59, 59, 999);

      const nowTime = now.getTime();
      const targetTime = target.getTime();
      const difference = targetTime - nowTime;

      if (difference <= 0) {
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
        };
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      return { days, hours, minutes, seconds };
    };

    // Calculate immediately
    setTimeLeft(calculateTimeLeft());

    // Update every second
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, [examDate]);

  const timeUnits = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  // Format exam date as "12 February"
  const formatExamDate = (date: Date) => {
    const day = date.getDate();
    const month = date.toLocaleDateString("en-US", { month: "long" });
    return `${day} ${month}`;
  };

  return (
    <div className="w-full flex flex-col items-center justify-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <Typography
          variant="TSemibold36"
          className="text-black !font-acorn text-center"
        >
          {examName} Exam 
        </Typography>
        <Typography
          variant="TSemibold16"
          className="text-darkGrey !font-ttCommons text-center"
        >
          FRCR2A Exam will be held on {formatExamDate(examDate)}
        </Typography>
      </div>
      <div className="flex flex-col items-center gap-3">
       
        <div className="flex items-center justify-center gap-3 md:gap-4 lg:gap-6 flex-wrap">
          {timeUnits.map((unit) => (
            <div
              key={unit.label}
              className="flex flex-col items-center gap-2 min-w-[65px] sm:min-w-[75px] md:min-w-[90px]"
            >
              <div className="bg-[#FBF4E6] rounded-[12px] px-3 py-3 sm:px-4 sm:py-3 md:px-5 md:py-4 shadow-sm border border-black/10 w-full">
                <Typography
                  variant="TSemibold20"
                  className="text-black !font-acorn text-center text-2xl sm:text-3xl md:text-4xl"
                >
                  {String(unit.value).padStart(2, "0")}
                </Typography>
              </div>
              <Typography
                variant="TRegular14"
                className="text-black !font-ttCommons text-center text-xs sm:text-sm"
              >
                {unit.label}
              </Typography>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ExamCountdownTimer;
