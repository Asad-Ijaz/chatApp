"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const PricingPlanCardSkeleton = () => {
  return (
    <div className="relative min-h-full h-full w-full flex items-stretch">
      <div className="rounded-[24px] gap-4 px-5 2xl:py-[30px] md:py-6 py-5 h-full w-full flex flex-col bg-card">
        {/* Header: Title + Badge */}
        <div className="flex 2xl:items-start flex-row justify-between gap-1">
          <Skeleton className="h-7 w-28 rounded-lg" />
          <Skeleton className="h-6 w-24 rounded-[18px]" />
        </div>

        {/* Price Section */}
        <div className="flex flex-col gap-[5px]">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-24 rounded-lg" />
            <Skeleton className="h-9 w-20 rounded-md" />
          </div>
          <Skeleton className="h-5 w-28 rounded-lg" />
        </div>

        {/* Features List */}
        <div className="flex flex-col gap-2 flex-grow">
          {[1, 2, 3, 4].map((_, index) => (
            <div
              key={index}
              className="flex items-start gap-[6px] 2xl:gap-[10px]"
            >
              <Skeleton className="h-5 w-5 rounded-full flex-shrink-0" />
              <Skeleton className="h-5 w-full rounded-lg" />
            </div>
          ))}
        </div>

        {/* Button */}
        <Skeleton className="h-10 w-full rounded-md mt-[14px]" />
      </div>
    </div>
  );
};

export default PricingPlanCardSkeleton;
