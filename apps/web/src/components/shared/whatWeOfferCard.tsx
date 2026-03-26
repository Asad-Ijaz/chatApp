"use client";

import React from "react";
import { Typography } from "@repo/ui/components/shared/typography";
import Image from "next/legacy/image";

interface WhatWeOfferCardProps {
  Icon: React.ReactNode;
  title: string;
  description: string;
  onActivate?: () => void;
  isActive?: boolean;
  imageUrl: string;
}

const WhatWeOfferCard = ({
  Icon,
  title,
  description,
  onActivate,
  isActive = false,
  imageUrl,
}: WhatWeOfferCardProps) => {
  return (
    <>
      <div className="flex flex-col h-full pt-[22px] md:pt-[10px] ">
        <div className="2xl:h-[56px] h-[50px] w-full  "></div>

        <div
          className={`rounded-[16px] h-full 2xl:p-6 md:p-5 p-4 transition-all duration-300 flex flex-col 2xl:gap-5 gap-4 items-center ${
            isActive
              ? "bg-white border-primary shadow-lg"
              : "bg-[#EEE7DA] hover:bg-white"
          }`}
          onMouseEnter={() => onActivate?.()}
          onFocus={() => onActivate?.()}
          onClick={() => onActivate?.()}
          tabIndex={0}
          role="button"
          aria-pressed={isActive}
        >
          <div className="  2xl:mt-[-80px] md:w-[112px] md:h-[112px] w-[100px] h-[100px] rounded-full flex items-center justify-center mt-[-70px]">
            {Icon}
          </div>
          <Typography
            variant="TRegular24"
            className="text-black !font-semibold mt-1 font-acorn"
          >
            {title}
          </Typography>
          <Typography
            variant="TRegular24"
            className="text-black text-center font-ttCommons"
          >
            {/* {description} */}
            <div dangerouslySetInnerHTML={{ __html: description || "" }} />
          </Typography>
        </div>
      </div>

      {isActive && (
        <div className="border-[4px] border-darkGrey md:hidden my-[50px] w-full rounded-[20px] overflow-hidden transition-all duration-300">
          <Image
            src={imageUrl}
            alt={title}
            width={600}
            height={340}
            layout="responsive"
          />
        </div>
      )}
    </>
  );
};

export default WhatWeOfferCard;
