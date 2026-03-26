import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";
import { Navbar } from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";

const PricingView = () => {
  return (
    <>
      <Navbar />

      <div className="w-full min-h-[calc(100vh-100px)] bg-background  flex justify-center items-center">
        <div className="flex flex-col gap-4 items-center">
          <Typography variant="TPageHeading24" className="text-center">
            We are working on something great for you. Stay tuned!
          </Typography>

          <Link
            href="/"
            className="font-acorn font-medium rounded-[10px] py-3 px-6 bg-primary text-center  text-black"
          >
            Back to Home
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PricingView;
