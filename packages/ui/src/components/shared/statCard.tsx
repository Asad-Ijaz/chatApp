import React from "react";
import { Typography } from "./typography";
import { MLPArrowRightIcon } from "./icons";

const StatCard = ({
  topLeftIcon,
  bottomRightIcon,
  title,
  stat,
  bgColor,
  onClick,
}: {
  topLeftIcon: React.ReactNode;
  bottomRightIcon: React.ReactNode;
  title: string;
  stat: string;
  bgColor: string;
  onClick: () => void;
}) => {
  return (
    <div
      style={{ backgroundColor: bgColor }}
      className="rounded-[16px] 2xl:px- md:px-3 px-4   lg:py-5 py-4   relative"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex md:flex-row flex-col md:items-center gap-4 flex-1 min-w-0">
          <div className="w-[42px] 2xl:w-[60px] h-[42px] p-2 2xl:h-[60px] flex items-center justify-center rounded-full bg-white shrink-0">
            {topLeftIcon}
          </div>
          <div className="flex flex-col gap-0 min-w-0 flex-1">
            <Typography variant="TMedium16" className="line-clamp-1 !text-base">
              {title}
            </Typography>
            <Typography variant="TSemibold24" className="!text-2xl">
              {stat}
            </Typography>
          </div>
        </div>
        {title === "Flagged Questions" && (
          <div
            onClick={onClick}
            className="w-5 h-5 rounded-full bg-background flex items-center justify-center cursor-pointer shrink-0"
          >
            <MLPArrowRightIcon className="!size-[10px]" />
          </div>
        )}
      </div>

      <div className="absolute bottom-[10px] right-[14px] ">
        {bottomRightIcon}
      </div>
    </div>
  );
};

export default StatCard;
