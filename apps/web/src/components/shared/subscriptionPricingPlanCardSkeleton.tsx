import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const SubscriptionPricingPlanCardSkeleton = () => {
  return (
    <div className="relative">
      <div className="rounded-[24px] gap-4 px-5 2xl:py-[30px] md:py-6 py-5 h-full flex flex-col shadow-subscription-card">
        <div className="flex 2xl:items-start flex-row justify-between gap-1">
          <Skeleton className="h-6 w-32" />
          <div className="flex items-center gap-1 self-start">
            <Skeleton className="h-6 w-24 rounded-[18px]" />
            <Skeleton className="h-6 w-20 rounded-[18px]" />
          </div>
        </div>

        <div className="flex flex-col gap-[5px]">
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-20 rounded-md" />
          </div>
          <Skeleton className="h-5 w-28" />
        </div>

        <div className="flex flex-col gap-2 flex-grow">
          {[1, 2, 3, 4].map((index) => (
            <div
              key={index}
              className="flex items-start gap-[6px] 2xl:gap-[10px]"
            >
              <Skeleton className="w-5 h-5 rounded-full flex-shrink-0" />
              <Skeleton className="h-5 flex-1" />
            </div>
          ))}
        </div>
        <Skeleton className="h-10 w-full rounded-md mt-[14px]" />
      </div>
    </div>
  );
};

export default SubscriptionPricingPlanCardSkeleton;
