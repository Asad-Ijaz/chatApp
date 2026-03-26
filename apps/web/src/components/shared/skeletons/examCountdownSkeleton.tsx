import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const ExamCountdownSkeleton = () => {
  return (
    <div className="w-full bg-card rounded-[24px] p-6 md:p-8 lg:p-10 shadow-sm border border-black/5 animate-pulse">
      <div className="flex flex-col items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-2">
          {/* Title Placeholder */}
          <Skeleton className="h-10 w-48 rounded-lg" />
          {/* Subtitle Placeholder */}
          <Skeleton className="h-4 w-64 rounded-md" />
        </div>
        
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center justify-center gap-3 md:gap-4 lg:gap-6 flex-wrap">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col items-center gap-2 min-w-[65px] sm:min-w-[75px] md:min-w-[90px]">
                {/* Timer Box */}
                <Skeleton className="h-[60px] sm:h-[70px] md:h-[80px] w-full rounded-[12px]" />
                {/* Unit Label */}
                <Skeleton className="h-3 w-10 mt-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamCountdownSkeleton;
