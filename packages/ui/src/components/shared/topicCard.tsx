import { Typography } from "./typography";
import { getDiseaseIcon } from "./diseaseIconRenderer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { X, RotateCcw } from "lucide-react";
import { MLPDotsIcon, MLPPencilIcon } from "./icons";
import { cn } from "@/lib/utils";
interface topicCardProps {
  _id: string;
  name: string;
  numberOfQuestions: number;
  slug?: string;
  isFlashcardTopic?: boolean;
}
export interface TestCardMenuItem {
  label: string;
  icon?: any;
  onClick: (id: string, data?: any) => void;
  show?: boolean;
  className?: string;
}
const TopicCard = ({
  data,
  onClick,
  numberOfQuestions,
  isFlashcardTopic,
  threeDots,
  progress,
  menuItems,
  onRemove,
  onUpdate,
  onResetSession,
}: {
  data: topicCardProps;
  onClick: (id: string, slug: string, name: string) => void;
  numberOfQuestions: number;
  isFlashcardTopic?: boolean;
  progress?: number;
  threeDots: boolean;
  menuItems?: any[];
  onRemove?: (_id: string) => void;
  onUpdate?: (_id: string) => void;
  onResetSession?: (_id: string) => void;
}) => {
  const diseaseIcon = getDiseaseIcon(data?.name, {
    iconSize: "2xl:size-10 size-6",
    isFlashcardTopic,
  });

  return (
    <div
      onClick={() =>
        onClick(data?._id, data?.slug as string, data?.name as string)
      }
      className="cursor-pointer h-full"
    >
      <div className="w-full h-full bg-[#EEE7DA] rounded-[16px]   p-4   flex-row flex items-center 2xl:gap-4 gap-3 relative">
        <div
          style={{ backgroundColor: diseaseIcon?.color }}
          className={`w-[60px] sm:w-[50px] sm:h-[50px]  2xl:w-[72px]  h-[60px] p-2 2xl:h-[72px] flex items-center justify-center rounded-full  `}
        >
          {diseaseIcon?.icon}
        </div>
        <div className="flex flex-row justify-between items-center gap-1 w-full flex-1 ">
          <div className={`flex flex-col   flex-1  gap-0`}>
            <div className="flex justify-between w-full">
              <div className="flex flex-col gap-1">
                <Typography
                  variant="TMedium16"
                  className="     !font-acorn line-clamp-1  "
                >
                  {data?.name}
                </Typography>
                <Typography
                  variant="TMedium14"
                  className=" text-[#616161]     "
                >
                  {`${numberOfQuestions} Questions`}
                </Typography>
              </div>
              {threeDots && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className={cn(
                        "w-8 h-8 cursor-pointer rounded-full flex items-center justify-center bg-card shrink-0",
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
                              item.className,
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
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
            {progress !== undefined && progress !== null && (
              <div className="flex flex-row items-center gap-2 w-full">
                <div className="flex-1 bg-background rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(0, progress))}%`,
                    }}
                  />
                </div>
                <Typography
                  variant="TRegular16"
                  className=" text-[#616161] font-semibold min-w-[35px] text-right"
                >
                  {Math.round(progress)}%
                </Typography>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicCard;
