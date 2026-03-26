import React, { useState } from "react";
import { Typography } from "./typography";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { MLPDotsIcon } from "./icons";
import { ChevronRight, ChevronDown, FolderIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { FolderCardMenuItem } from "./folderCard";
import { getDiseaseIcon } from "./diseaseIconRenderer";

export interface FolderAccordionProps {
  children: React.ReactNode;
  data: any;
  menuItems?: FolderCardMenuItem[];
  hideMenu?: boolean;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onToggle?: (isExpanded: boolean) => void;
  renderAsGrid?: boolean;
  gridClassName?: string;
  emptyStateMessage?: string;
}

const FolderAccordion = ({
  children,
  data,
  menuItems,
  hideMenu = false,
  defaultExpanded = false,
  expanded: controlledExpanded,
  onToggle,
  renderAsGrid = false,
  gridClassName = "grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 2xl:gap-5",
  emptyStateMessage = "There is no topic",
}: FolderAccordionProps) => {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);

  // Use controlled state if provided, otherwise use internal state
  const isExpanded =
    controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const toggleExpanded = () => {
    const newState = !isExpanded;
    if (controlledExpanded === undefined) {
      setInternalExpanded(newState);
    }
    onToggle?.(newState);
  };

  const diseaseIcon = data?.name
    ? getDiseaseIcon(data?.name, {
        iconSize: "2xl:size-10 size-6",
        isFlashcardTopic: false,
      })
    : {
        icon: <FolderIcon className="w-5 h-5" color="#000" />,
        color: "#000",
      };

  return (
    <div className="w-full flex flex-col gap-0 bg-card rounded-[10px] overflow-hidden">
      {/* Folder Header - Clickable */}
      <div
        onClick={toggleExpanded}
        className="w-full px-4 py-3 flex items-center gap-3 cursor-pointer bg-black/5 transition-colors duration-200"
      >
        {/* Chevron Icon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleExpanded();
          }}
          className="w-8 h-8 mr-3 rounded-full flex items-center bg-background justify-center hover:bg-black/10 transition-colors shrink-0"
        >
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-black" />
          ) : (
            <ChevronRight className="w-5 h-5 text-black" />
          )}
        </button>

        {/* Folder Icon */}
        <div
          style={{ backgroundColor: diseaseIcon?.color }}
          className="p-[6px] 2xl:p-[10px] w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
        >
          {diseaseIcon?.icon}
        </div>

        {/* Folder Content */}
        <div className="flex flex-1 justify-between items-center gap-2 min-w-0">
          <div className="flex flex-col flex-1 min-w-0">
            <Typography variant="TMedium18" className="line-clamp-1">
              {data?.name}
            </Typography>
            <Typography variant="TMedium14" className="text-darkGrey text-xs">
              {data?.totalTopics || data?.topics?.length || 0} Topics
            </Typography>
          </div>

          {/* Dropdown Menu */}
          {!hideMenu && (
            <div onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/70 hover:bg-black/80 transition-colors shrink-0"
                  >
                    <MLPDotsIcon color="#fff" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="max-w-[160px] rounded-[12px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {menuItems && menuItems.length > 0
                    ? menuItems
                        .filter(
                          (item: FolderCardMenuItem) => item.show !== false
                        )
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
                    : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-4 py-4 w-full">
          {React.Children.count(children) === 0 ? (
            <div className="px-5 py-8 flex items-center justify-center">
              <Typography
                variant="TRegularCaption"
                className="text-darkGrey !font-acorn"
              >
                {emptyStateMessage}
              </Typography>
            </div>
          ) : renderAsGrid ? (
            <div className={gridClassName}>{children}</div>
          ) : (
            <div className="w-full">{children}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default FolderAccordion;
