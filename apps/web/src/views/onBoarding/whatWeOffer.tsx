"use client";

import React, { useState, useRef, useEffect } from "react";
import { Typography } from "@repo/ui/components/shared/typography";
import {
  MLPFlashCardIcon,
  MLPTumoursIcon,
  MLPExamsIcon,
  MLPTimeIcon,
} from "@repo/ui/components/shared/icons";
import Image from "next/image";
import { cn } from "@/lib/utils";

type WhatWeOfferItem = {
  id: number;
  title: string;
  description: string;
  imageUrl?: string;
  iconType: "flashcard" | "tumour" | "exam" | "tracking";
};

const WhatWeOffer = () => {
  const [activeTab, setActiveTab] = useState<number>(1);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<{ [key: number]: HTMLButtonElement | null }>({});

  const whatWeOfferData: WhatWeOfferItem[] = [
    {
      id: 1,
      title: "Flashcards",
      description:
        "Master tumor staging, dose fractionation, and OAR constraints with proven spaced repetition. Boost recall by 80%. </br> >2000 flashcards",
      imageUrl: "/assets/images/flashcardHome2.png",
      iconType: "flashcard",
    },
    {
      id: 3,
      title: "Tumour Mode",
      description:
        "Master one tumour type at a time. Focus your revision where it matters most. </br> >3000 questions",
      imageUrl: "/assets/images/tumour.png",
      iconType: "tumour",
    },
    {
      id: 2,
      title: "Exam and Test mode",
      description:
        "Create timed tests to focus strategically. You can also practice an exam under FRCR exam conditions.",
      imageUrl: "/assets/images/exam.png",
      iconType: "exam",
    },
    {
      id: 4,
      title: "Intelligent Tracking",
      description:
        "Smart analytics show exactly where to focus your study time for maximum impact.",
      imageUrl: "/assets/images/intelligentTracking.png",
      iconType: "tracking",
    },
  ];

  const getIcon = (iconType: string, isActive: boolean) => {
    const color = isActive ? "#ffffff" : "#111111";
    const className = iconType === "tracking" ? "h-8 w-8" : "h-7 w-7";

    switch (iconType) {
      case "flashcard":
        return <MLPFlashCardIcon color={color} className={className} />;
      case "tumour":
        return <MLPTumoursIcon color={color} className={className} />;
      case "exam":
        return <MLPExamsIcon color={color} className={className} />;
      case "tracking":
        return <MLPTimeIcon color={color} className={className} />;
      default:
        return null;
    }
  };

  const activeItem =
    whatWeOfferData?.find((item) => item?.id === activeTab) ||
    whatWeOfferData?.[0];


  // 1. Add a ref to track if it's the first render
  const isFirstRender = useRef(true);

  useEffect(() => {
    // 2. Skip the scroll logic on the very first load
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // 3. Only scroll the tab into view if it exists
    if (tabRefs.current?.[activeTab]) {
      tabRefs.current?.[activeTab]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeTab]);
  return (
    <div id="learning-strategies" className="container  ">
      <div className="flex flex-col gap-3 lg:mb-[50px] md:mb-[30px] mb-10 md:max-w-full max-w-[294px] mx-auto">
        <Typography
          variant="TSemibold40"
          className="text-black text-center font-acorn"
        >
          Learning Strategies
        </Typography>
        <Typography
          variant="TRegular24"
          className="text-grey text-center font-ttCommons leading-[24px]"
        >
          Evidence Based Strategies to Learn & Pass FRCR Exams
        </Typography>
      </div>

      {/* Tabs Section */}
      <div className="flex justify-center mb-8 w-full">
        <div ref={tabsContainerRef} className="flex overflow-x-auto gap-3  ">
          {whatWeOfferData?.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (el) {
                    tabRefs.current[item.id] = el;
                  }
                }}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "px-4 py-2 rounded-full mb-2 transition-all duration-300 flex items-center gap-2 font-ttCommons text-base font-medium whitespace-nowrap flex-shrink-0",
                  isActive
                    ? "bg-primary text-white"
                    : "bg-white text-black border border-black/10 hover:border-black/20 hover:shadow-sm"
                )}
              >
                <div className="h-[30px] w-[30px] flex items-center justify-center flex-shrink-0">
                  {getIcon(item.iconType, isActive)}
                </div>
                <Typography
                  variant="TRegular24"
                  className={cn(
                    "font-ttCommons",
                    isActive ? "text-white" : "text-black"
                  )}
                >
                  {item?.title}
                </Typography>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Section */}
      <div className="flex flex-col gap-6 items-center w-full">
        {/* Description Text */}
        <div className="text-center max-w-3xl mx-auto px-4">
          <Typography
            variant="TRegular24"
            className="text-black font-ttCommons"
          >
            <div
              dangerouslySetInnerHTML={{
                __html: activeItem?.description || "",
              }}
            />
          </Typography>
        </div>

        {/* Image */}
        <div className="border-[4px] flex flex-col border-darkGrey rounded-[20px] overflow-hidden mx-auto max-w-[731px] w-full">
          <div className="w-full  ">
            <Image
              src={activeItem?.imageUrl || ""}
              alt={"images"}
              width={1350}
              height={643}
              // layout="responsive"
              className="  w-full object-conver object-left"
            />
            {activeItem?.title === "Flashcards" && <Image
              src="/assets/images/flashcardHome1.png"
              alt={"images"}
              width={1350}
              height={643}
              // layout="responsive"
              className="  w-full object-conver object-left"
            />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatWeOffer;
