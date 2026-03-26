import { Skeleton } from "@/components/ui/skeleton";

const StatCardSkeleton = () => {
  return (
    <div className="rounded-[16px] bg-card/45 2xl:px- md:px-3 px-4   lg:py-5 py-4 md:flex-row flex-col flex md:items-center md:gap-4 gap-[10px] relative">
      <div className="">
        <Skeleton className="w-[42px]  2xl:w-[60px]  h-[42px] p-2 2xl:h-[60px] flex items-center justify-center rounded-full " />
      </div>
      <div className="flex flex-col gap-2 w-full">
        <Skeleton className="w-full h-4 " />
        <Skeleton className="w-20 h-4" />
      </div>
    </div>
  );
};

export default StatCardSkeleton;
