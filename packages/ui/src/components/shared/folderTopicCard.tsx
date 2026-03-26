import React, { ReactNode } from "react";
import {
  MLPArrowRightIcon,
  MLPDotsIcon,
  MLPExamsIcon,
  MLPPencilIcon,
  MLPTestsIcon,
} from "./icons";
import { Typography } from "./typography";
import { formatDate } from "@/lib/helperFunction";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { X, RotateCcw } from "lucide-react";
import { getDiseaseIcon } from "./diseaseIconRenderer";

interface TestCardProps {
  _id: string;
  sessionTitle: string;
  createdAt?: string;
  time?: string;
  numberOfQuestions?: number;
  sessionStatus?: string;
}

export interface TestCardMenuItem {
  label: string;
  icon?: ReactNode;
  onClick: (id: string, data?: TestCardProps) => void;
  show?: boolean;
  className?: string;
}

interface TestCardDataProps {
  data: TestCardProps;
  isTest?: boolean;
  onClick?: (_id: string, name: string, status: string) => void;
  threeDots?: boolean;
  onRemove?: (_id: string) => void;
  onUpdate?: (_id: string) => void;
  onResetSession?: (_id: string) => void;
  sessionTitle?: string;
  onCardClick?: (_id: string) => void;
  menuItems?: TestCardMenuItem[];
  isFlashcardTopic?: boolean;
  progress?: number;
}
const FolderTopicCard = ({
  data,
  isTest,
  onClick,
  threeDots,
  onRemove,
  onUpdate,
  onResetSession,
  onCardClick,
  sessionTitle,
  menuItems,
  isFlashcardTopic,
  progress,
}: TestCardDataProps) => {
  const items: { type: string; content: string }[] = [
    data?.numberOfQuestions !== undefined && data?.numberOfQuestions !== null
      ? {
          type: "questions",
          content: `${data.numberOfQuestions} cards`,
        }
      : null,
    data?.createdAt && {
      type: "date",
      content: formatDate(data.createdAt || "", "long"),
    },
    data?.time && { type: "time", content: `${data.time} minutes` },
  ].filter((item): item is { type: string; content: string } => Boolean(item));

  const diseaseIcon = sessionTitle
    ? getDiseaseIcon(sessionTitle, {
        iconSize: "2xl:size-10 size-6",
        isFlashcardTopic,
      })
    : null;

  return (
    <div
      onClick={() => onCardClick && onCardClick(data?._id)}
      className={`${sessionTitle ? "cursor-pointer" : "cursor-default"} hover:bg-black/5 rounded-[10px] bg-background px-2 py-2 flex flex-col justify-center gap-2 w-full h-full`}
    >
      <div className="w-full    flex-row  flex md:items-center 2xl:gap-4 gap-3 relative">
        <div
          style={{
            backgroundColor: sessionTitle
              ? diseaseIcon?.color
              : isTest
                ? "#B7CBEA"
                : "#F5D867",
          }}
          className={`  2xl:p-[12px]  p-[8px] 2xl:w-12  ${sessionTitle ? "" : isTest ? "bg-[#B7CBEA]" : "bg-[#F5D867]"}      w-10 h-10 p-2 2xl:h-12 flex items-center justify-center rounded-full  `}
        >
          {sessionTitle ? (
            diseaseIcon?.icon
          ) : isTest ? (
            <MLPTestsIcon className="" color="#000" />
          ) : (
            <MLPExamsIcon className="" color="black" />
          )}
        </div>
        <div className="flex flex-row justify-between items-center gap-[10px] flex-1 min-w-0">
          <div className="flex flex-col flex-1 min-w-0">
            <Typography variant="TMedium14" className="line-clamp-1">
              {sessionTitle || data?.sessionTitle}
            </Typography>
            <Typography
              variant="TRegularCaption"
              className="text-darkGrey flex items-center 2xl:gap-[10px] gap-[5px] flex-wrap 2xl:!text-sm !text-xs"
            >
              {items.map((item, index) => (
                <span
                  key={item.type}
                  className={`${sessionTitle && item?.type === "questions" ? "!border-l-[0px] !pl-0" : "block"} ${sessionTitle && item?.type === "date" ? "!hidden !border-l-none !pl-0" : "block"}
                    ${index === 0 ? "" : " border-l border-l-black/10 px-2"}
                  `}
                >
                  {item.content}
                </span>
              ))}
            </Typography>
            {progress !== undefined && progress !== null && (
              <div className="flex flex-row items-center gap-2 w-full ">
                <div className="flex-1 bg-card rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(0, progress))}%`,
                    }}
                  />
                </div>
                <Typography
                  variant="TRegular16"
                  className=" text-[#616161] font-semibold min-w-[35px] text-right text-xs"
                >
                  {Math.round(progress)}%
                </Typography>
              </div>
            )}
          </div>
          {threeDots ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    "w-8 h-8 cursor-pointer rounded-full flex items-center justify-center bg-card shrink-0"
                  )}
                >
                  <MLPDotsIcon className="" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="max-w-[160px] rounded-[12px]"
                onClick={(e) => e.stopPropagation()}
              >
                {menuItems && menuItems.length > 0 ? (
                  // Render custom menu items from parent
                  menuItems
                    .filter((item: TestCardMenuItem) => item.show !== false)
                    .map((item: TestCardMenuItem, index: number) => (
                      <DropdownMenuItem
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation();
                          item.onClick(data?._id, data);
                        }}
                        className={cn(
                          "flex items-center gap-2 cursor-pointer py-2",
                          item.className
                        )}
                      >
                        {item.icon || null}
                        <span>{item.label}</span>
                      </DropdownMenuItem>
                    ))
                ) : (
                  // Fallback to default menu items for backward compatibility
                  <>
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
                    {!sessionTitle && onClick && (
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onClick(
                            data?._id,
                            data?.sessionTitle as string,
                            data?.sessionStatus as string
                          );
                        }}
                        className="flex items-center gap-2 cursor-pointer py-2 px-2"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Continue Session</span>
                      </DropdownMenuItem>
                    )}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              onClick={() =>
                onClick
                  ? onClick(
                      data?._id,
                      data?.sessionTitle as string,
                      data?.sessionStatus as string
                    )
                  : undefined
              }
              className={cn(
                "w-8 h-8 cursor-pointer rounded-full flex items-center justify-center bg-card shrink-0"
              )}
            >
              <MLPArrowRightIcon className="" />
            </button>
          )}
        </div>
      </div>
      {data?.sessionStatus && (
        <div className="w-full   flex items-center justify-end">
          <Typography
            variant="TMedium14"
            className={cn(
              "inline-block px-3 py-1 rounded-full font-medium",
              data.sessionStatus.toLowerCase() === "ongoing" ||
                data.sessionStatus.toLowerCase() === "in progress"
                ? "bg-amber-100 text-amber-800"
                : data.sessionStatus.toLowerCase() === "completed" ||
                    data.sessionStatus.toLowerCase() === "complete"
                  ? "bg-green-100 text-green-800"
                  : "text-darkGrey bg-gray-100"
            )}
          >
            {data.sessionStatus}
          </Typography>
        </div>
      )}
    </div>
  );
};

export default FolderTopicCard;
