"use client";

import React, { useState } from "react";
import { Typography } from "@/components/shared/typography";
import { cn } from "@repo/ui/lib/utils";

interface CollapsibleStatCardProps {
  icon: React.ReactElement;
  label: string;
  count: number;
  iconBgColor: string;
  isExpanded?: boolean;
  onToggle?: () => void;
}

const CollapsibleStatCard: React.FC<CollapsibleStatCardProps> = ({
  icon,
  label,
  count,
  iconBgColor,
  isExpanded = true,
  onToggle,
}) => {
  // Use controlled state if isExpanded prop is provided, otherwise use internal state
  const [internalExpanded, setInternalExpanded] = useState(isExpanded);
  const expanded = isExpanded !== undefined ? isExpanded : internalExpanded;

  const handleToggle = () => {
    if (isExpanded === undefined) {
      // Only update internal state if not controlled
      setInternalExpanded((prev) => !prev);
    }
    onToggle?.();
  };

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-4 bg-background rounded-[12px] transition-all duration-300 cursor-pointer",
        expanded ? "2xl:p-5 p-4" : "p-3 items-center justify-center"
      )}
      onClick={handleToggle}
    >
      <div
        className={cn(
          "flex flex-col gap-[10px]",
          expanded ? "" : "items-center"
        )}
      >
        <div
          className={cn(
            "rounded-full flex items-center justify-center",
            expanded ? "p-1 w-7 h-7" : "p-2 w-10 h-10",
            iconBgColor
          )}
        >
          {icon}
        </div>
        {expanded && (
          <Typography variant="TMedium16" className="text-darkGrey">
            {label}
          </Typography>
        )}
      </div>
      {expanded && (
        <>
          <div className="h-[1px] bg-black/10" />
          <Typography variant="TSemibold18" className="text-black">
            {count || 0}
          </Typography>
        </>
      )}
    </div>
  );
};

export default CollapsibleStatCard;
