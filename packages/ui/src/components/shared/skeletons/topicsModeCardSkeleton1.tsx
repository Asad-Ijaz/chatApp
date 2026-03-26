import { Typography } from "@/components/shared/typography";
import { Skeleton } from "@/components/ui/skeleton";

const TopicsModeCardSkeleton = () => {
  return (
    <div className="flex flex-col gap-5 bg-card/45  rounded-[16px]">
      <div className="w-full  2xl:px-5  md:px-3 px-4 lg:pt-5 pt-4 flex-row  flex md:items-center 2xl:gap-4 gap-3 relative">
        <div
          //   style={{ backgroundColor: data?.bgColor }}
          className="w-[60px] sm:w-[50px] sm:h-[50px]  2xl:w-[74px]  h-[60px] p-2 2xl:h-[74px] flex items-center justify-center rounded-full  "
        >
          <Skeleton className="w-full h-4 " />
        </div>
        <div className="flex flex-row justify-between items-center gap-1 w-full flex-1 ">
          <Typography
            variant="TSemibold24"
            as="div"
            className="flex-1 flex items-center  2xl:!text-2xl   md:!text-lg !text-xl   !font-acorn line-clamp-1  "
          >
            <Skeleton className="w-full h-4" />
          </Typography>
          <Skeleton className="w-8 h-8 rounded-full" />
        </div>
      </div>
      <div className="rounded-[16px] 2xl:px-5 bg-card/45  md:px-3 px-4   lg:py-5 py-4 md:flex-row flex-col flex md:items-center 2xl:gap-4 gap-3 relative">
        <div className="flex flex-col gap-[2px]">
          <Typography
            variant="TMedium16"
            as="div"
            className="line-clamp-1 w-full "
          >
            <Skeleton className="w-[80px] h-4  " />
          </Typography>
          <Typography variant="TSemibold24" as="div" className=" ">
            <Skeleton className="w-[70%] h- " />
          </Typography>
        </div>
        <div className="absolute bottom-[14px] right-[14px] ">
          <Skeleton className="w-8 h-8 rounded-full  " />
        </div>
      </div>
    </div>
  );
};

export default TopicsModeCardSkeleton;
