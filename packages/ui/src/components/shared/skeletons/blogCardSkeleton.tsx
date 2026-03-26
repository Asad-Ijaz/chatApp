import { Skeleton } from "../../ui/skeleton";

const BlogCardSkeleton = () => {
  return (
    <div className="rounded-[12px] bg-white pb-4 shadow-md flex flex-col gap-4">
      <div className="relative rounded-t-[16px] h-[190px] overflow-hidden">
        <Skeleton className="w-full h-full" />
      </div>
      <div className="px-4   flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-2">
          {/* Title skeleton */}
          <Skeleton className="h-6 w-3/4" />
          {/* Headline skeleton (multiple lines) */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          {/* Date skeleton */}
          <Skeleton className="h-4 w-1/4 mt-2" />
        </div>
        {/* Button skeleton */}
        <Skeleton className="h-9 w-full rounded-md" />
      </div>
    </div>
  );
};

export default BlogCardSkeleton;
