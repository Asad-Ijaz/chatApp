"use client";

import React from "react";
import { Typography } from "./typography";
import { MLPArrowRightIcon } from "./icons";
import StatCard from "./statCard";
import Link from "next/link";

interface MenuLinkCardProps {
  data: {
    title: string;
    leftIcon: React.ReactNode;
    bgColor: string;
    link: string;
    bottomRightIcon: React.ReactNode;
    stat: number;
    reviewTitle: string;
  };
  onBlockedRoute?: (route: string) => void;
  checkAccessBeforeNavigate?: (route: string) => boolean;
}

const MenuLinkCard = ({ data, onBlockedRoute, checkAccessBeforeNavigate }: MenuLinkCardProps) => {
  // Check if route is accessible
  const isAccessible = checkAccessBeforeNavigate
    ? checkAccessBeforeNavigate(data.link)
    : true;

  const handleClick = (e: React.MouseEvent) => {
    // If route is not accessible, prevent all navigation
    if (!isAccessible) {
      e.preventDefault();
      e.stopPropagation();
      if (onBlockedRoute) {
        onBlockedRoute(data.link);
      }
      return false;
    }
    // Otherwise, let navigation proceed normally
    return true;
  };

  // If route is not accessible, render as div instead of Link to prevent top loader
  if (!isAccessible) {
    return (
      <div
        onClick={handleClick}
        className="hover:shadow-lg transition-all duration-300 flex flex-col gap-5 bg-card rounded-[16px] cursor-pointer"
      >
      <div className="w-full  2xl:px-5  md:px-3 px-4 lg:pt-5 pt-4 flex-row  flex md:items-center 2xl:gap-4 gap-3 relative">
        <div
          style={{ backgroundColor: data?.bgColor }}
          className="w-[60px] sm:w-[50px] sm:h-[50px]  2xl:w-[74px]  h-[60px] p-2 2xl:h-[74px] flex items-center justify-center rounded-full  "
        >
          {data?.leftIcon}
        </div>
        <div className="flex flex-row justify-between items-center gap-1 w-full flex-1 ">
          <Typography
            variant="TSemibold24"
            className="flex-1 flex items-center  2xl:!text-2xl   md:!text-lg !text-xl   !font-acorn line-clamp-1  "
          >
            {data?.title}
          </Typography>
          <div
            onClick={handleClick}
            className="w-8 h-8 rounded-full bg-background   flex items-center justify-center cursor-pointer"
          >
            <MLPArrowRightIcon className="" />
          </div>
        </div>
      </div>
      <div
        style={{ backgroundColor: data?.bgColor }}
        className="rounded-[16px] 2xl:px-5  md:px-3 px-4   lg:py-5 py-4 md:flex-row flex-col flex md:items-center 2xl:gap-4 gap-3 relative"
      >
        <div className="flex flex-col gap-[2px]">
          <Typography variant="TMedium16" className="line-clamp-1 ">
            {data?.reviewTitle}
          </Typography>
          <Typography variant="TSemibold24" className=" ">
            {data?.stat}
          </Typography>
        </div>
        <div className="absolute bottom-[14px] right-[14px] ">
          {data?.bottomRightIcon}
        </div>
      </div>
      {/* <div className='absolute bottom-[14px] right-[14px] '>
            {bottomRightIcon}
        </div> */}
      </div>
    );
  }

  // If route is accessible, use Link for proper navigation
  return (
    <Link 
      href={data?.link} 
      className="hover:shadow-lg transition-all duration-300 flex flex-col gap-5 bg-card  rounded-[16px]"
    >
      <div className="w-full  2xl:px-5  md:px-3 px-4 lg:pt-5 pt-4 flex-row  flex md:items-center 2xl:gap-4 gap-3 relative">
        <div
          style={{ backgroundColor: data?.bgColor }}
          className="w-[60px] sm:w-[50px] sm:h-[50px]  2xl:w-[74px]  h-[60px] p-2 2xl:h-[74px] flex items-center justify-center rounded-full  "
        >
          {data?.leftIcon}
        </div>
        <div className="flex flex-row justify-between items-center gap-1 w-full flex-1 ">
          <Typography
            variant="TSemibold24"
            className="flex-1 flex items-center  2xl:!text-2xl   md:!text-lg !text-xl   !font-acorn line-clamp-1  "
          >
            {data?.title}
          </Typography>
          <div className="w-8 h-8 rounded-full bg-background   flex items-center justify-center">
            <MLPArrowRightIcon className="" />
          </div>
        </div>
      </div>
      <div
        style={{ backgroundColor: data?.bgColor }}
        className="rounded-[16px] 2xl:px-5  md:px-3 px-4   lg:py-5 py-4 md:flex-row flex-col flex md:items-center 2xl:gap-4 gap-3 relative"
      >
        <div className="flex flex-col gap-[2px]">
          <Typography variant="TMedium16" className="line-clamp-1 ">
            {data?.reviewTitle}
          </Typography>
          <Typography variant="TSemibold24" className=" ">
            {data?.stat}
          </Typography>
        </div>
        <div className="absolute bottom-[14px] right-[14px] ">
          {data?.bottomRightIcon}
        </div>
      </div>
      {/* <div className='absolute bottom-[14px] right-[14px] '>
            {bottomRightIcon}
        </div> */}
    </Link>
  );
};

export default MenuLinkCard;
