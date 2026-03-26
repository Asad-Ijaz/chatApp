"use client";
import React, { useState } from "react";
import { useScrollThreshold } from "@repo/ui/lib/helperFunction";
import { Typography } from "@/components/shared/typography";
import { MLPPrimaryStarIcon, NavBurgerIcon } from "@/components/shared/icons";
import NotificationProfileButtons from "@/components/shared/notificationProfileButtons";
import MobileDashboardSidebar from "./mobileDashboardSidebar";

const DashboardNavbarV1 = ({
  title,
  sideBarLinks,
  onSignOut,
  onManageSubscription,
  onProfileClick,
  hasSubscription,
  hideProfile,
  renderTourButton,
}: {
  title: string;
  sideBarLinks?: any[];
  onSignOut?: () => void;
  onManageSubscription?: () => void;
  onProfileClick?: () => void;
  hasSubscription?: boolean;
  hideProfile?: boolean;
  renderTourButton?: React.ReactNode;
}) => {
  const isScrolled = useScrollThreshold(30);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <>
      <div
        className={`sticky bg-[#FBF4E6]
             top-0 z-30 2xl:pt-[30px] pt-5   2xl:px-[50px] md:px-[30px] px-4     flex items-center transition-all duration-300 ${
               isScrolled
                 ? "2xl:pb-[30px] pb-5  shadow-[0_4px_4px_-2px_rgba(236,72,153,0.25)]"
                 : "shadow-none"
             }  `}
      >
        <div className="flex flex-col 2xl:gap-[10px] gap-[5px] w-full ">
          <div className="flex items-center justify-between gap-[5px] w-full">
            <div className="flex items-center ">
              <button
                onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              >
                <NavBurgerIcon className="sm:hidden block" />
              </button>

              <Typography
                variant="TSemibold24"
                className=" font-acorn!   items-start gap-2 sm:flex hidden "
              >
                {title}
              </Typography>
              <div className="sm:block hidden ml-[10px]">
                <MLPPrimaryStarIcon />
              </div>
            </div>
            <NotificationProfileButtons
              onSignOut={onSignOut}
              onManageSubscription={onManageSubscription}
              onProfileClick={onProfileClick}
              hasSubscription={hasSubscription}
              hideProfile={hideProfile}
              renderTourButton={renderTourButton}
            />
          </div>
        </div>
      </div>
      <div className="2xl:pb-[30px] pb-5  2xl:px-[50px] md:px-[30px] px-4 sm:pt-0 pt-5">
        <Typography
          variant="TSemibold24"
          className="!capitalize font-acorn! sm:hidden flex items-start gap-2 "
        >
          {title}
          <MLPPrimaryStarIcon />
        </Typography>
        <div className="flex justify-between mt-[5px]   gap-2">
          <Typography variant="TRegular20" className="!text-[#616161]  ">
            {`Let's study!`}
          </Typography>
        </div>
      </div>
      {isMobileSidebarOpen && (
        <MobileDashboardSidebar
          setIsMobileSidebarOpen={setIsMobileSidebarOpen}
          sideBarLinks={sideBarLinks}
        />
      )}
    </>
  );
};

export default DashboardNavbarV1;
