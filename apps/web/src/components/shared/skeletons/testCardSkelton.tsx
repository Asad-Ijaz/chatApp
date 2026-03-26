import React from "react";
import { Typography } from "@repo/ui/components/shared/typography";
import { Skeleton } from "@/components/ui/skeleton";

const TestCardSkelton = () => {
  return (
    <div className="w-full bg-card rounded-[16px]  bg-card/45  px-5 py-4 flex-row  flex md:items-center 2xl:gap-4 gap-3 relative">
      <Skeleton className="  2xl:w-12        w-10 h-10 p-2 2xl:h-12 flex items-center justify-center rounded-full" />

      <div className="flex  flex-row justify-between items-center gap-[10px] w-full flex-1 ">
        <div className="flex flex-col gap-1 flex-1">
          <Skeleton className="w-full h-4" />

          <Typography
            variant="TMedium14"
            as="div"
            className="   flex-1 flex items-center 2xl:gap-[10px] gap-[5px] flex-wrap  2xl:!text-sm !text-xs"
          >
            {[1, 2, 3].map((_, index) => (
              <Skeleton key={index} className="w-[50px] h-4" />
            ))}
          </Typography>
        </div>

        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
    </div>
  );
};

export default TestCardSkelton;
