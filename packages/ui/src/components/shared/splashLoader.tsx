"use client";
import React from "react";
import { Oval, ThreeDots } from "react-loader-spinner";
import { Typography } from "@/components/shared/typography";

const SplashLoader = ({ isOval = false }: { isOval?: boolean }) => {
  if (isOval) {
    return (
      <div className="flex items-center w-full justify-center min-h-[calc(100vh-220px)]">
        <Oval
          visible={true}
          height="60"
          width="60"
          secondaryColor="#000000 "
          color="#FEB5DF "
          ariaLabel="oval-loading"
          wrapperStyle={{}}
          wrapperClass=""
        />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="flex flex-col items-center justify-center gap-4">
        {/* <Typography variant="TSemibold24">Loading...</Typography> */}
        <ThreeDots color="#FEB5DF" height={80} width={80} />
      </div>
    </div>
  );
};

export default SplashLoader;
<div className="flex items-center w-full justify-center min-h-[calc(100vh-220px)]">
  <Oval
    visible={true}
    height="60"
    width="60"
    secondaryColor="#000000 "
    color="#FEB5DF "
    ariaLabel="oval-loading"
    wrapperStyle={{}}
    wrapperClass=""
  />
</div>;
