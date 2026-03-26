import React from "react";
import { Navbar } from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import ComingSoon from "../../../components/shared/comingSoon";

const AboutView = () => {
  return (
    <>
      <Navbar />

      <ComingSoon />

      <div className="w-full bg-background">
        <Footer />
      </div>
    </>
  );
};

export default AboutView;
