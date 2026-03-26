import React, { memo } from "react";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { MLPDotsIcon, MLPPencilIcon } from "./icons";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/helperFunction";
import BlogMediaRenderer from "./blogMediaRenderer";

const BlogCard = memo(
  ({
    data,
    onRemove,
    onUpdate,
    threeDots,
  }: {
    data: any;
    onRemove?: (_id: string) => void;
    onUpdate?: (_id: string) => void;
    threeDots?: boolean;
  }) => {
    const router = useRouter();

    const handleNavigate = () => {
      const slugParam = data?.slug ? `?slug=${data.slug}` : "";
      router.push(`/blogs/${data?._id}${slugParam}`);
    };

    return (
      <div
        className="rounded-[12px] !bg-card pb-4 shadow-md flex justify-between flex-col gap-4 cursor-pointer"
        onClick={handleNavigate}
      >
        <div className="relative w-full aspect-[16/9] rounded-t-[16px] overflow-hidden">
          <BlogMediaRenderer
            url={data?.coverImage}
            alt={data?.title || "Blog cover"}
            fill
            className="object-cover"
          />

          <div
            className="absolute w-full min-h-[70px] flex items-end p-2 bottom-0 left-0 z-20 
bg-gradient-to-t from-black/80 via-black/40 to-transparent"
          >
            <div className="flex  flex-wrap justify-end items-end gap-2 w-full h-full">
              {data?.tumours?.map((topic: string, index: number) => (
                <div
                  key={index}
                  className="bg-[#FEB5DF] text-black px-3 py-1 rounded-full text-xs font-semibold shadow-sm"
                >
                  {topic}
                </div>
              ))}
            </div>
          </div>
          {threeDots && (
            <div className="absolute top-3 right-3 z-20">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      "w-8 h-8 cursor-pointer rounded-full flex items-center justify-center bg-white",
                    )}
                  >
                    <MLPDotsIcon color="#000" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="max-w-[160px] rounded-[12px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onUpdate && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdate && onUpdate(data?._id);
                      }}
                      className="flex items-center gap-2 cursor-pointer py-2"
                    >
                      <MLPPencilIcon color="#fff" className="h-4 w-4" />
                      <span>Update</span>
                    </DropdownMenuItem>
                  )}
                  {onRemove && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove && onRemove(data?._id);
                      }}
                      className="flex items-center gap-2 cursor-pointer py-2"
                    >
                      <X className="h-4 w-4" />
                      <span>Remove</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
        <div className="px-4   flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-2">
            <Typography
              variant="TSemibold16"
              className="!font-acorn line-clamp-1"
            >
              {data?.title}
            </Typography>
            <Typography variant="TRegular16" className="line-clamp-2">
              {data?.headline}
            </Typography>
            <Typography
              variant="TRegular14"
              className="text-grey cursor-pointer"
            >
              {formatDate(data?.createdAt)}
            </Typography>
          </div>
        </div>
        <Button
          size={"sm"}
          className="!font-acorn"
          onClick={(e) => {
            e.stopPropagation();
            handleNavigate();
          }}
        >
          {" "}
          View Blog
        </Button>
      </div>
    );
  },
);
export default BlogCard;
