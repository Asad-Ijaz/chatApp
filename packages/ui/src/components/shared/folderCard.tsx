import React, { ReactNode } from "react";
import { Typography } from "./typography";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { MLPDotsIcon, MLPPencilIcon, MLPTestsIcon } from "./icons";
import { X, FolderIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FolderCardMenuItem {
  label: string;
  icon?: ReactNode;
  onClick: (id: string, data?: any) => void;
  show?: boolean;
  className?: string;
}

interface FolderCardProps {
  children: React.ReactNode;
  data: any;
  menuItems?: FolderCardMenuItem[];
  hideMenu?: boolean;
}

const FolderCard = ({
  children,
  data,
  menuItems,
  hideMenu = false,
}: FolderCardProps) => {
  return (
    <div className="w-full flex flex-col gap-0  bg-card rounded-[10px]      ">
      <div className="rounded-[16px]   px-3 py-3 flex flex-col gap-2">
        <div className="w-full flex items-center gap-3 relative">
          {/* Icon */}
          <div className="w-10 h-10 p-[6px] rounded-[12px] bg-[#B7CBEA] flex items-center justify-center">
            <FolderIcon color="#000" />
          </div>

          {/* Content */}
          <div className="flex flex-1 justify-between items-center gap-2 w-full">
            <div className="flex flex-col flex-1">
              <Typography
                variant="TMedium18"
                className="line-clamp-2 max-w-[150px]"
              >
                {data?.name}
              </Typography>

              <Typography
                variant="TMedium14"
                className="text-darkGrey flex gap-2 flex-wrap text-xs"
              >
                <span>{data?.totalTopics} Topics</span>
              </Typography>
            </div>

            {/* Dropdown Menu (NO ARROW) */}
            {!hideMenu && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="w-8 h-8 rounded-full  flex items-center justify-center bg-black/70     "
                  >
                    <MLPDotsIcon color="#fff" />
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
                      .filter((item: FolderCardMenuItem) => item.show !== false)
                      .map((item: FolderCardMenuItem, index: number) => (
                        <DropdownMenuItem
                          key={index}
                          onClick={(e) => {
                            e.stopPropagation();
                            item.onClick(data?._id || data?.id, data);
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
                      <DropdownMenuItem className="flex items-center gap-2 py-2">
                        <MLPPencilIcon className="h-4 w-4" />
                        <span>Edit</span>
                      </DropdownMenuItem>

                      <DropdownMenuItem className="flex items-center gap-2 py-2 text-red-600">
                        <X className="h-4 w-4" />
                        <span>Delete</span>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>
      <div className="max-h-[95px] overflow-y-auto custom-scroll">
        {children}
      </div>
    </div>
  );
};

export default FolderCard;
