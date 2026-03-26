import { MLPRatingStarIcon } from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import Image from "next/legacy/image";
import React from "react";

const ComingSoog = () => {
  return (
    <div className="sm:container ">
      <div className="overflow-hidden   relative bg-accent4 sm:rounded-[16px] w-full flex items-center justify-center p-8 sm:p-[46px]  ">
        <div className="flex flex-col   justify-center item-center sm:gap-[30px] gap-5 max-w-[400px] w-full mx-auto">
          <Typography
            variant="TSemibold40"
            className=" !font-acorn text-center"
          >
            Coming Soon
          </Typography>
          <div className="flex flex-col sm:gap-5 gap-2 w-full items-center ">
            <div className="flex items-center gap-2">
              <MLPRatingStarIcon className="size-5" />
              <Typography variant="TPageHeading24" className=" ">
                FRCR level 1
              </Typography>
            </div>
            <div className="flex items-center gap-2">
              <MLPRatingStarIcon className="size-5" />
              <Typography variant="TPageHeading24" className=" ">
                FRCR 2b
              </Typography>
            </div>
            <div className="flex items-center gap-2">
              <MLPRatingStarIcon className="size-5" />
              <Typography variant="TPageHeading24" className=" ">
                Courses
              </Typography>
            </div>
          </div>
        </div>
        <div className="md:max-w-[327px] sm:max-w-[200px] max-w-[170px] absolute top-0 -left-10 w-full h-full">
          <Image
            src="/assets/images/comingSoonTop.png"
            alt="coming soon"
            width={327}
            height={377}
          />
        </div>
        <div className="md:max-w-[226px] sm:max-w-[150px] max-w-[120px] absolute -bottom-2 -right-12  ">
          <Image
            src="/assets/images/comingSoonBottom.png"
            alt="coming soon bottom"
            width={226}
            height={239}
          />
        </div>
      </div>
    </div>
  );
};
export default ComingSoog;
