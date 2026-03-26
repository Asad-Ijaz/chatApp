"use client";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import { navigateAndScrollToSection } from "../../../lib/utils/scrollUtils";

const FeaturesView = () => {
  const router = useRouter();

  // Redirect to home page with learning-strategies hash
  useEffect(() => {
    navigateAndScrollToSection(router, {
      route: "/",
      sectionId: "learning-strategies",
      offsetTop: 130,
    });
  }, [router]);

  return (
    <>
      <Navbar />

      <div className="w-full min-h-[calc(100vh-100px)] bg-background  flex justify-center items-center">
        <div className="flex flex-col gap-4 items-center">
          <Typography variant="TPageHeading24" className="text-center">
            Redirecting to Learning Strategies...
          </Typography>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default FeaturesView;
