import React from "react";
import { Typography } from "@repo/ui/components/shared/typography";
import {
  MLPFullLogoIcon,
  MLPMessageIcon,
} from "@repo/ui/components/shared/icons";
import Link from "next/link";
import { Youtube, Instagram } from "lucide-react";
import Image from "next/image";

const footerData = {
  branding: {
    logo: "C",
    brandName: "Comprehending Cancer",
    description:
      "A learning platform for postgraduate Clinical Oncology, Radiation Oncology and Oncology Residents. Learn Smarter and Faster.",
    copyright: " © 2026 - The Oncology Resident Portal. All rights reserved",
  },
  usefulLinks: {
    title: "Useful Links:",
    links: [
      {
        label: "About",
        href: "/about",
      },
      {
        label: "Blogs",
        href: "/blogs",
      },
      {
        label: "Policy",
        href: "/policy",
      },
    ],
  },
  contactInfo: {
    title: "Get In Touch",
    email: {
      icon: <MLPMessageIcon />,
      text: "theoncologyresident@gmail.com",
      href: "https://mail.google.com/mail/?view=cm&fs=1&to=theoncologyresident@gmail.com",
    },
    socials: [
      {
        icon:   <MLPMessageIcon className="!text-black !w-5 !h-5" color="black"  />,
        title: "theoncologyresident@gmail.com",
        href: "https://mail.google.com/mail/?view=cm&fs=1&to=theoncologyresident@gmail.com",
      },
      {
        icon: (
          <Image
            width={20}
            height={20}
            src="/assets/images/youtube.svg"
            alt="youtube"
            className="w-5 h-5 stroke-[1.5]"
          />
        ),
        href: "https://www.youtube.com/@TheOncologyResident",
        title: "YouTube",
      },
      {
        icon: (
          <Image
            width={20}
            height={20}
            src="/assets/images/instagram.svg"
            alt="instagram"
            className="w-5 h-5 stroke-[1.5]"
          />
        ),
        href: "https://www.instagram.com/theoncologyresident/?hl=en",
        title: "Instagram",
      },
    ],
  },
};

const Footer = () => {
  return (
    <div className="bg-background 2xl:pb-[50px]  sm:pb-[30px] pb-4 ">
      <footer className="bg-black   2xl:py-[60px] py-[40px] 2xl:mx-[50px]  rounded-[24px] sm:mx-[30px] mx-4  ">
        <div className="container">
          {/* <div className="flex lg:flex-row flex-col   gap-8  "> */}
          <div className="grid md:grid-cols-2  gap-8  ">
            {/* Left Column - Branding */}
            <div className="col-span-1  max-w-[776px] w-full">
              <div className="flex flex-col   gap-[30px]    max-w-[438px]  w-full">
                <div className=" max-w-[140px] w-full sm:mt-[-30px]  ">
                  <MLPFullLogoIcon color="white" className="!size-[100px]" />
                </div>
                <Typography
                  variant="TRegular20"
                  className="font-ttCommons   text-white  leading-relaxed !text-xl"
                >
                  {footerData.branding.description}
                </Typography>
              </div>
            </div>
            <div className="  grid  lg:grid-cols-2  md:gap-4 gap-[30px]    ">
              <div className="flex flex-col  sm:gap-[40px] gap-[30px]  ">
                <Typography
                  variant="TPageHeading24"
                  className=" font-acorn   !font-bold   text-white !text-2xl"
                >
                  {footerData.usefulLinks.title}
                </Typography>

                <div className="flex flex-col 2xl:gap-5  lg:gap-4 gap-3">
                  {footerData.usefulLinks.links.map((link, index) => (
                    <Link
                      key={index}
                      href={link.href}
                      className=" font-ttCommons text-white  hover:opacity-100 hover:text-primary transition-colors duration-200"
                    >
                      <Typography
                        variant="TRegular20"
                        className="text-inherit !text-xl"
                      >
                        {link.label}
                      </Typography>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Right Column - Contact Information */}
              <div className="flex flex-col  sm:gap-[40px] gap-[30px] ">
                <Typography
                  variant="TPageHeading24"
                  className="font-acorn !font-bold text-white   !text-2xl"
                >
                  {footerData.contactInfo.title}
                </Typography>

                <div className="flex flex-col 2xl:gap-8 lg:gap-6 gap-5 max-w-[338px] w-full">
                    <div className="flex items-center gap-4">
                    {footerData.contactInfo.socials.map((social, index) => (
                      <a
                        key={index}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-full bg-white transition-all duration-300 text-black  hover:scale-110 hover:shadow-lg transition-all duration-300 border border-primary/20"
                        title={social.title}
                      >
                        {social.icon}
                      </a>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2">
                    {/* <div className="text-white mt-0.5 pointer-events-none">
                      {footerData.contactInfo.email.icon}
                    </div> */}
                    <a
                      href={footerData.contactInfo.email.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white leading-relaxed break-all !text-[19px] hover:text-primary transition-colors"
                    >
                      {footerData.contactInfo.email.text}
                    </a>
                  </div>

                
                </div>
              </div>
            </div>
          </div>
          <Typography
            variant="TRegular20"
            className="    !font-medium 2xl:mt-[30px] sm:mt-6 mt-[30px] text-[#C0C0C0] !text-xl"
          >
            {footerData.branding.copyright}
          </Typography>
        </div>
      </footer>
    </div>
  );
};

export default Footer;
