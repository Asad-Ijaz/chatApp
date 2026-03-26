import React from "react";
import { Typography } from "@repo/ui/components/shared/typography";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRouter } from "nextjs-toploader/app";
import { useAuth } from "../../lib/hooks/authHook";

const LearnWithUs = () => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  return (
    <div className="sm:container sm:mx-auto w-full">
      <div className="bg-[#EEE7DA] relative sm:rounded-[16px]    bg-center bg-no-repeat   w-full 2xl:py-20 sm:py-[60px] py-[20px] flex items-center justify-center sm:min-h-[240px] min-h-[140px] 2xl:min-h-[307px]">
        <div className="absolute w-full 2xl:max-w-[267px] sm:max-w-[200px] max-w-[107px] left-0 top-0">
          <Image
            src="/assets/images/learnWithTopTab.png"
            alt="learnWithUsBg"
            width={327}
            height={377}
          />
        </div>
        <div className="absolute w-full 2xl:max-w-[236px] sm:max-w-[139px] max-w-[70px] bottom-0 right-0">
          <Image
            src="/assets/images/learnWithBottomTab.png"
            alt="learnWithUsBg"
            width={236}
            height={239}
          />
        </div>
        <div className="relative flex 2xl:max-w-[451px] lg:max-w-[251px]  sm:max-w-[200px] max-w-[148px] w-full mx-auto flex-col 2xl:gap-[50px]  sm:gap-8 gap-4">
          <Typography
            variant="TSemibold40"
            className="font-acorn text-black text-center 2xl:text-[40px] sm:text-3xl lg:text-[32px] md:text-2xl text-lg"
          >
            Learn With Us
          </Typography>
          <Button
            className="w-full font-acorn  "
            onClick={() => {
              if (isAuthenticated) {
                router.push("/dashboard");
              } else {
                router.push("/sign-up");
              }
            }}
          >
            {isAuthenticated ? "Visit Dashboard" : "Create Account"}
          </Button>
        </div>
        <div className="absolute w-full 2xl:max-w-[450px]  lg:max-w-[217px] md:max-w-[180px] sm:max-w-[117px] max-w-[85px]  sm:left-[40px] left-[15px] lg:left-[80px]    top-[-10px] md:-top-[20px]">
          <Image
            src="/assets/images/learnWithSeparately.webp"
            alt="learnWithUsBg"
            width={350}
            height={309}
          />
        </div>

        <div className="absolute 2xl:max-w-[316px] md:max-w-[178px]  sm:max-w-[140px] max-w-[70px] lg:right-[116px]  md:right-[58px] sm:right-8 right-4 bottom-0  ">
          <Image
            src="/assets/images/learnWithFamily.webp"
            alt="learnWithUsBg"
            width={316}
            height={243}
          />
        </div>
      </div>
    </div>
  );
};

export default LearnWithUs;
