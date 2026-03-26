"use client";

import React, { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import "swiper/css/effect-coverflow";
import SubscriptionPricingPlanCard from "../../components/shared/subscriptionPricingPlanCard";
import { Typography } from "@/components/shared/typography";
import PricingPlanCardSkeleton from "../../components/shared/skeletons/pricingPlanCardSkeleton";

const SubscriptionPricingPlanSwiper = ({
  pricingPlans,
  isLoading,
  user,
}: any) => {
  const swiperRef = useRef<any>(null);
  const hasMultiplePlans = pricingPlans?.length > 1;
  return (
    <>
      <div className="flex flex-col gap-5 lg:mb-[60px] mb-[30px]">
        <Typography
          variant="TSemibold40"
          className="!text-black text-center font-acorn"
        >
          Subscription Pricing Plans
        </Typography>
        {/* <Typography
          variant="TRegular24"
          className="text-grey text-center font-ttCommons"
        >
          Reach your potential through our tailored plans for Talklet
        </Typography> */}
      </div>

      <div className="w-full block h-full   mx-auto container 2xl:px-[8px] xl:px-[8px] lg:px-[10px] md:px-[12px] px-4">
        <Swiper
          ref={swiperRef}
          pagination={true}
          modules={[Pagination]}
          className="subscriptionSwiper  min-h-full h-full w-full"
          onBeforeInit={(swiper) => {
            swiperRef.current = swiper;
          }}
          grabCursor={true}
          loop={false}
          autoplay={false}
          slidesPerView={1}
          spaceBetween={16}
          breakpoints={{
            0: {
              slidesPerView: 1,
              spaceBetween: 24,
            },

            640: {
              slidesPerView: 1.2,
              spaceBetween: 24,
            },

            768: {
              slidesPerView: 2.2,
              spaceBetween: 24,
            },

            1280: {
              slidesPerView: 3,
              spaceBetween: 24,
            },
            1536: {
              slidesPerView: 3,
              spaceBetween: 24,
            },
          }}
        >
          {isLoading ? (
            <>
              {Array.from({ length: 3 }).map((_, index) => (
                <SwiperSlide key={index} className="h-auto pb-10">
                  <PricingPlanCardSkeleton key={index} />
                </SwiperSlide>
              ))}
            </>
          ) : (
            pricingPlans
              ?.slice()
              ?.reverse()
              ?.map((item: any, index: number) => (
                <SwiperSlide key={index} className="h-auto pb-10">
                  <div className="h-full w-full flex items-stretch">
                    <SubscriptionPricingPlanCard {...item} user={user} />
                  </div>
                </SwiperSlide>
              ))
          )}
        </Swiper>
      </div>
    </>
  );
};

export default SubscriptionPricingPlanSwiper;
