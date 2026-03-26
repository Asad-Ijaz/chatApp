import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const TopicCardSkeleton = () => {
  return (
    <div>
      <div className="w-full bg-card rounded-[16px]   p-4   flex-row   flex md:items-center 2xl:gap-4 gap-3 relative">
        <Skeleton className="w-[60px] sm:w-[50px] sm:h-[50px]  2xl:w-[72px]  h-[60px] p-2 2xl:h-[72px] flex items-center justify-center rounded-full   " />

        <div className="flex flex-row justify-between items-center gap-1 w-full flex-1 ">
          <div className="flex flex-col gap-1 flex-1">
            <Skeleton className="w-20 h-4   " />

            <Skeleton className="w-20 h-4   " />
          </div>
          {/* <Skeleton className="w-8 h-8  rounded-full" /> */}
        </div>
      </div>
    </div>
  );
};

export default TopicCardSkeleton;
