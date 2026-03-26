"use client";

import React, { useEffect, useState } from "react";
import { Typography } from "@/components/shared/typography";
import { ChevronLeft } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { useWindowResize } from "@/lib/helperFunction";

interface StatItem {
  icon: React.ReactElement;
  label: string;
  count: number;
  iconBgColor: string;
}

interface MicroReportSectionProps {
  title: string;
  stats: StatItem[];
  onCollapsedChange?: (isCollapsed: boolean) => void;
}

const MicroReportSection: React.FC<MicroReportSectionProps> = ({
  title,
  stats,
  onCollapsedChange,
}) => {
  const { width } = useWindowResize();
  const [isCollapsed, setIsCollapsed] = useState<boolean>(
    width > 1024 ? true : false
  );
  useEffect(() => {
    if (width < 1024) {
      setIsCollapsed(false);
    }
  }, [width]);

  useEffect(() => {
    onCollapsedChange?.(isCollapsed);
  }, [isCollapsed, onCollapsedChange]);

  const handleToggle = () => {
    setIsCollapsed((prev) => !prev);
  };

  return (
    <div className="relative   w-full ">
      {/* Toggle Button */}
      <div
        onClick={handleToggle}
        className={cn(
          "absolute -left-3 top-[44px] w-6 h-6 hidden lg:flex justify-center items-center rounded-full bg-white transition-all duration-300 cursor-pointer z-10",
          isCollapsed ? "rotate-180" : "rotate-0"
        )}
      >
        <div className="w-[18px] h-[18px] bg-primary rounded-full flex justify-center items-center">
          <ChevronLeft className="w-4 h-4 text-black" />
        </div>
      </div>

      {/* Content Container */}
      <div
        className={cn(
          "rounded-[24px]    md:sticky top-[90px] bg-card transition-all duration-300 overflow-hidden",
          isCollapsed
            ? "2xl:max-w-[80px] lg:max-w-[70px] 2xl:p-5 p-3"
            : "2xl:max-w-[300px] lg:max-w-[250px] 2xl:p-[30px] p-4 sm:p-5"
        )}
      >
        <Typography
          variant="TMedium18"
          className={`!font-acorn w-full  mb-5 ${isCollapsed ? "text-center" : ""}`}
        >
          {isCollapsed ? "MR" : title}
        </Typography>

        <div
          className={cn(
            "flex gap-5 transition-all duration-300",
            isCollapsed
              ? "flex-col items-center"
              : "flex-col sm:flex-row md:flex-col sm:grid sm:grid-cols-3 lg:grid-cols-1"
          )}
        >
          {stats.map((stat, index) => (
            <div
              key={index}
              className={cn(
                "flex bg-background rounded-[12px] transition-all duration-300",
                isCollapsed
                  ? "w-full p-3 items-center justify-center"
                  : "w-full flex-col gap-4 2xl:p-5 p-4"
              )}
            >
              <div
                className={cn(
                  "flex gap-[10px]",
                  isCollapsed ? "flex-col items-center" : "flex-col"
                )}
              >
                <div
                  className={cn(
                    "rounded-full flex items-center justify-center",
                    isCollapsed ? "p-1 w-7 h-7" : "p-1 w-7 h-7",
                    stat.iconBgColor
                  )}
                >
                  {isCollapsed ? stat?.count || 0 : stat?.icon}
                </div>
                {!isCollapsed && (
                  <Typography variant="TMedium16" className="text-darkGrey">
                    {stat?.label}
                  </Typography>
                )}
              </div>
              {!isCollapsed && (
                <>
                  <div className="h-[1px] bg-black/10" />
                  <Typography variant="TSemibold18" className="text-black">
                    {stat?.count || 0}
                  </Typography>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MicroReportSection;
