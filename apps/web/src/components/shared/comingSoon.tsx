import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";
import { Clock, Mail } from "lucide-react";

const ComingSoon: React.FC = () => {
  return (
    <div className="w-full min-h-[calc(100vh-100px)] bg-background flex justify-center items-center py-12 px-4">
      <div className="container max-w-2xl mx-auto">
        <div className="flex flex-col gap-8 items-center text-center">
          {/* Icon Container */}
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
            <div className="relative bg-primary/10 rounded-full p-8 flex items-center justify-center">
              <Clock className="w-16 h-16 text-primary" strokeWidth={1.5} />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex flex-col gap-4 items-center">
            <Typography variant="TSemibold40" className="text-black font-acorn">
              Coming Soon
            </Typography>
            <Typography
              variant="TRegular16"
              className="text-grey font-arial max-w-md"
            >
              We're working hard to bring you something amazing. Stay tuned!
            </Typography>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center w-full">
            <Link href="/">
              <Button className="font-acorn font-medium rounded-[10px] py-3 px-8 bg-primary text-black hover:bg-primary/90 transition-colors duration-300 flex items-center gap-2 w-full sm:w-auto">
                <span>Back to Home</span>
              </Button>
            </Link>
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=theoncologyresident@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-acorn justify-center font-medium rounded-[10px] py-3 px-8 bg-white text-black border-2 border-primary hover:bg-primary/5 transition-colors duration-300 flex items-center gap-2 w-full sm:w-auto"
            >
              <Mail className="w-5 h-5" />
              <span>Contact Support</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;
