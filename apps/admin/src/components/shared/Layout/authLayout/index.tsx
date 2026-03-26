'use client'
import React, { useState } from "react";


const AuthLayout = ({ gridClassWrapper, inputCardClass, children }: { gridClassWrapper?: string, inputCardClass?: string, children: React.ReactNode }) => {
  return (
    <div className="relative flex items-center w-full min-h-screen  bg-top bg-no-repeat bg-cover h-max  ">

      <div className="container w-full  mx-auto ">
        {/* title and description  */}


        <div className={`text-white text-2xl px-4   ${inputCardClass}`}>
          {children}
        </div>

      </div>
      {/* <Toaster /> */}
    </div>
  );
};

export default AuthLayout;
