import Image from "next/image";
import React from "react";
import { TSemibold72, Typography } from "@repo/ui/components/shared/typography";
import { Button } from "@/components/ui/button";
import { useRouter } from "nextjs-toploader/app";
import { useAuth } from "../../lib/hooks/authHook";
import { Youtube, Instagram } from "lucide-react";

const Hero = () => {
  console.log("");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  return (
    <div className="pt-[60px] 2xl:pt-20">
      <div className="container ">
        <div className="grid 2xl:grid-cols-[39.9%_50%]    md:grid-cols-2 gap-10 md:gap-6 2xl:gap-[10.1%]">
          <div className=" max-w-[594px]   w-full min-h-full flex justify-center items-center">
            <div className="flex flex-col md:items-start items-center gap-10">
              <div className="flex flex-col gap-4">
                <Typography
                  variant="TSemibold72"
                  className="font-acorn text-black md:text-left text-center "
                >
                  The Oncology Resident
                </Typography>
                <Typography
                  variant="TRegular32"
                  className="text-darkGrey !font-ttCommons md:text-left text-center"
                >
                  {`Your FRCR success partner—created by NHS Clinical Oncologists who are award-winning `}
                  <span className="inline-flex items-center gap-1.5">
                    educators
                    <Image
                      src="/assets/images/trophy.svg"
                      alt="Award trophy"
                      width={28}
                      height={28}
                      className="inline-block flex-shrink-0"
                    />
                  </span>
                </Typography>
              </div>
              <div className="flex w-full  md:justify-end justify-center items-center gap-4 -mb-6">
                {/* <a 
                  href="https://www.youtube.com/@TheOncologyResident" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full bg-card text-black hover:bg-primary hover:text-white transition-all duration-300 shadow-sm border border-primary/10"
                  title="YouTube"
                >
                  <Youtube className="w-6 h-6 stroke-[1.5]" />
                </a>
                <a 
                  href="https://www.instagram.com/theoncologyresident/?hl=en" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full bg-card text-black hover:bg-primary hover:text-white transition-all duration-300 shadow-sm border border-primary/10"
                  title="Instagram"
                >
                  <Instagram className="w-6 h-6 stroke-[1.5]" />
                </a> */}
              </div>
              {/* <hr className="w-full "/> */}
              <div className="flex md:justify-start justify-center ">
                <Button
                  variant="default"
                  onClick={() => {
                    if (isAuthenticated) {
                      router.push("/dashboard");
                    } else {
                      router.push("/sign-in");
                    }
                  }}
                  className=" font-acorn   max-w-max mx-auto md:mx-0 min-w-[184px] font-semibold"
                >
                  {`Let’s Start`}
                </Button>
              </div>
            </div>
          </div>
          <div className="max-w-[747px] mx-auto min-h-full rounded-[20px] overflow-hidden">
            <Image
              src="/assets/images/heroBanner (1).webp"
              alt="hero"
              width={747}
              height={747}
              // className="hidden sm:block"
            />
            {/* <Image
              src="/assets/images/mobileHero.webp"
              alt="hero"
              width={831}
              height={585}
              className="sm:hidden block"
            /> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
