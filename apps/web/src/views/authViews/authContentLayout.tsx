import { MLPLogoIcon } from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const AuthLayout = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="grid md:grid-cols-2  ">
      <div className="md:block hidden relative bg-card 2xl:py-20 md:py-8 py-[60px] 2xl:px-[72px] sm:px-10 px-4  min-h-max  md:h-screen   md:sticky top-0       w-full">
        <div className="flex flex-col items-center lg:justify-center h-full  justify-center fy-center      2xl:gap-[50px] md:gap-[30px] gap-[60px] ">
          <Link href="/" className="cursor-pointer">
            <div className="max-w-[160px]  mx-auto w-full  ">
              <MLPLogoIcon className="!size-[160px]" />
            </div>
          </Link>
          <div className="max-w-[540px] w-full mx-auto">
            <Typography
              variant="TSemibold24"
              className="!font-acorn 2xl:mb-[10px] mb-[5px] text-center"
            >
              {title}
            </Typography>

            <Typography
              variant="TRegular16"
              className=" text-darkGrey text-center"
            >
              {description}
            </Typography>
          </div>

          <div className="max-w-[805px] w-full rounded-[24px] mx-auto aspect-[6/5] overflow-hidden">
            <Image
              src="/assets/images/authImage.png"
              alt="auth-map"
              width={805}
              height={680}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>
      <div className="flex md:items-center justify-center  sm:px-6 px-3 bg-background min-h-screen h-full">
        <div className="2xl:max-w-[586px] max-w-[400px] w-full mx-auto 2xl:py-20 md:py-10 py-10 ">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
