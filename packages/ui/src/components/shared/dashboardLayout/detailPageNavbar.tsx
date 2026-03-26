"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { useScrollThreshold } from "@repo/ui/lib/helperFunction";
import { Typography } from "@/components/shared/typography";
import { MLPBackArrowIcon } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import NotificationProfileButtons from "@/components/shared/notificationProfileButtons";
import { Skeleton } from "@/components/ui/skeleton";
import SharedInput from "../sharedInput";
const DetailPageNavbar = ({
  title,
  options,
  onSignOut,
  buttonChild,
  onButtonClick,
  isLoading,
  numberOfQuestions,
  hasSubscription,
  currentSearchValue,
  onProfileClick,
  onManageSubscription,
  hideProfile,
}: {
  title: string;
  options: { label: string; href: string; disabled?: boolean }[];
  onSignOut: () => void;
  buttonChild?: React.ReactNode;
  onButtonClick?: () => void;
  isLoading?: boolean;
  numberOfQuestions?: number;
  hasSubscription?: boolean;
  currentSearchValue?: string;
  onProfileClick?: () => void;
  onManageSubscription?: () => void;
  hideProfile?: boolean;
}) => {
  const isScrolled = useScrollThreshold(30);
  const router = useRouter();

  const handleBackClick = () => {
    router.back();
  };

  const handleBreadcrumbClick = (path: string) => {
    router.push(path);
  };

  return (
    <>
      <div
        className={`sticky bg-[#FBF4E6]
             top-0 z-40 2xl:pt-[30px] pt-5   2xl:px-[50px] md:px-[30px] px-4     flex items-center transition-all duration-300 ${
               isScrolled
                 ? "2xl:pb-3 pb-2  shadow-[0_4px_4px_-2px_rgba(236,72,153,0.25)]"
                 : "shadow-none"
             }  `}
      >
        <div className="flex flex-col 2xl:gap-[10px] gap-[5px] w-full ">
          <div className="flex items-start  justify-between gap-[5px] w-full">
            <div className="flex gap-[10px] ">
              {/* <Button
                variant="outline"
                size="icon"
                className=" border-dashed !min-w-0 border-[#616161]"
                onClick={handleBackClick}
              >
                <MLPBackArrowIcon />
              </Button> */}
              <div className="flex flex-col ">
                <Typography variant="TSemibold24" className=" !font-acorn ">
                  {title}
                </Typography>
                <Typography
                  variant="TRegular16"
                  className="!text-[#616161]   flex items-center flex-wrap   "
                >
                  {options?.map((option, index) => {
                    const isLast = index === options?.length - 1;
                    const isDisabled = option?.disabled;
                    return (
                      <span
                        key={index}
                        className={
                          isLast
                            ? "text-black"
                            : isDisabled
                              ? "text-[#616161] cursor-not-allowed opacity-60"
                              : "cursor-pointer hover:text-black transition-colors"
                        }
                        onClick={
                          isLast || isDisabled
                            ? undefined
                            : () => handleBreadcrumbClick(option?.href)
                        }
                      >
                        <span className="flex items-center">
                          <span>{option?.label}</span>
                          {!isLast && <span className="mx-2">/</span>}
                        </span>
                      </span>
                    );
                  })}
                </Typography>
              </div>
            </div>
            <NotificationProfileButtons
              onSignOut={onSignOut}
              onManageSubscription={onManageSubscription}
              hasSubscription={hasSubscription}
              onProfileClick={onProfileClick}
              hideProfile={hideProfile}
            />
          </div>
        </div>
      </div>
      <div className="flex gap-2 md:flex-row mt-3 flex-col lg:items-center justify-between 2xl:px-[50px] md:px-[30px] px-4 ">
        <div className="md:max-w-[300px] w-full md:order-1 order-2   ">
          {currentSearchValue !== undefined && (
            <SharedInput
              placeholder="Search"
              handleCallBack={(value: string) => {
                console.log(value, "value in handleCallBack");
                // setSearchValue(value);
              }}
              isLoading={isLoading}
              currentSearchValue={currentSearchValue}
            />
          )}
        </div>
        <div className="md:order-2 order-1 flex items-center self-end lg:self-center gap-2 lg:pb-0 pb-5">
          {numberOfQuestions !== null && numberOfQuestions !== undefined && (
            <div className="flex items-center gap-2">
              {isLoading ? (
                <Skeleton className="w-auto px-5 h-[40px] xl:h-[45px] rounded-[20px] flex items-center justify-center bg-card" />
              ) : (
                <div className="text-sm font-semibold text-black w-auto px-5 h-[40px] xl:h-[45px] bg-primary flex items-center justify-center rounded-[40px]">
                  {numberOfQuestions}
                </div>
              )}
            </div>
          )}

          {buttonChild && (
            <Button
              size={"sm"}
              className={` min-w-[146px] flex items-center gap-[5px]  `}
              onClick={() => onButtonClick && onButtonClick()}
            >
              {buttonChild && buttonChild}
            </Button>
          )}
        </div>
      </div>
    </>
  );
};

export default DetailPageNavbar;
