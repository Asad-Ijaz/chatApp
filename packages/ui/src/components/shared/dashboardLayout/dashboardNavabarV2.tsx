import React, { useState, useEffect } from "react";
import { useScrollThreshold } from "@repo/ui/lib/helperFunction";
import { Typography } from "@/components/shared/typography";
import { NavBurgerIcon } from "@/components/shared/icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { Button } from "@/components/ui/button";
import NotificationProfileButtons from "@/components/shared/notificationProfileButtons";
import SharedInput from "@repo/ui/components/shared/sharedInput";
import MobileDashboardSidebar from "./mobileDashboardSidebar";
const DashboardNavbarV2 = ({
  title,
  onSearch,
  searchPlaceholder,
  filters,
  setFilters,
  onButtonClick,
  buttonChild,
  sideBarLinks,
  onSignOut,
  onManageSubscription,
  onProfileClick,
  hasSubscription,
  selectTriggerClassName,
  isMostLeast,
  hideSortBy,
  isLoading,
  currentSearchValue,
  onLockedItemClick,
  hideProfile,
  renderTourButton,
}: {
  title: string;
  onSearch: (value: string) => void;
  searchPlaceholder: string;
  filters: { sortBy: string };
  setFilters: React.Dispatch<React.SetStateAction<{ sortBy: string }>>;
  buttonChild?: React.ReactNode;
  onButtonClick?: () => void;
  sideBarLinks?: any[];
  onSignOut?: () => void;
  onManageSubscription?: () => void;
  onProfileClick?: () => void;
  hasSubscription?: boolean;
  selectTriggerClassName?: string;
  isMostLeast?: boolean;
  hideSortBy?: boolean;
  isLoading?: boolean;
  currentSearchValue?: string;
  onLockedItemClick?: (link: any) => void;
  hideProfile?: boolean;
  renderTourButton?: React.ReactNode;
}) => {
  const handleSearch = (value: string) => {
    onSearch(value);
  };
  const isScrolled = useScrollThreshold(30);
  const filterOptions: { label: string; value: string }[] = [
    {
      label: "Most Recent",
      value: "desc",
    },
    {
      label: "Least Recent",
      value: "asc",
    },
  ];
  const filterOptionsForQuestion: { label: string; value: string }[] = [
    {
      label: "Most Questions",
      value: "most",
    },
    {
      label: "Least Questions",
      value: "least",
    },
  ];

  // Use filterOptionsForQuestion if isMostLeast prop is true, otherwise use default filterOptions
  const currentFilterOptions = isMostLeast
    ? filterOptionsForQuestion
    : filterOptions;

  // Get current filter value based on isMostLeast prop
  const currentFilterValue = isMostLeast
    ? (filters?.sortBy ?? "most")
    : (filters?.sortBy ?? "desc");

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
            <div className="flex  items-center gap-[10px] ">
              <Typography
                variant="TSemibold24"
                className=" sm:order-1 order-2  font-acorn! "
              >
                {title}
              </Typography>
              <button
                className="sm:order-2 order-1"
                onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              >
                <NavBurgerIcon className="sm:hidden block" />
              </button>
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
      {/* Only show filter section if there's search, filter, or button */}
      {(currentSearchValue !== undefined ||
        (hideSortBy && filters) ||
        buttonChild) && (
        <div className="pt-5 2xl:py-[30px]    2xl:px-[50px] md:px-[30px] px-4 flex lg:flex-row flex-col items-center justify-between gap-5 ">
          <div className="lg:max-w-[300px] w-full">
            {currentSearchValue !== undefined && (
              <SharedInput
                placeholder={searchPlaceholder || "Page Heading"}
                handleCallBack={handleSearch}
                isLoading={isLoading}
                currentSearchValue={currentSearchValue}
              />
            )}
          </div>

          <div className={`flex  items-center gap-[10px] w-full justify-end`}>
            {hideSortBy && (
              <Select
                value={currentFilterValue}
                onValueChange={(value: string) => {
                  setFilters((prev) => ({ ...prev, sortBy: value }));
                }}
              >
                <SelectTrigger
                  className={`text-sm! max-w-max !h-0 py-[20px]  font-acorn! font-semibold! !text-black ${selectTriggerClassName}`}
                >
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent className="text-sm! font-ttCommons! font-Medium! text-left! text-black!">
                  {currentFilterOptions.map((filter) => (
                    <SelectItem
                      key={filter.value}
                      value={filter.value}
                      className="text-left! text-black! "
                    >
                      {filter.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {buttonChild && (
              <Button
                size={"sm"}
                className={`!min-w-[146px] !h-0 py-[22px]  flex items-center gap-[5px]`}
                onClick={() => onButtonClick && onButtonClick()}
              >
                {buttonChild && buttonChild}
              </Button>
            )}
          </div>
        </div>
      )}
      {isMobileSidebarOpen && (
        <MobileDashboardSidebar
          setIsMobileSidebarOpen={setIsMobileSidebarOpen}
          sideBarLinks={sideBarLinks}
          onLockedItemClick={onLockedItemClick}
        />
      )}
    </>
  );
};

export default DashboardNavbarV2;
