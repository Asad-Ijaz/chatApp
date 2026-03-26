import React from "react";
import { Typography } from "@repo/ui/components/shared/typography";

const AuthViewsHeading = ({
  title,
  description,
  headingWrapperClassName,
}: {
  title: string;
  description: string;
  headingWrapperClassName?: string;
}) => {
  return (
    <div className={`flex flex-col gap-[10px] ${headingWrapperClassName} `}>
      <Typography
        variant="TSemibold24"
        className="capitalize text-blackText text-center !font-acorn "
      >
        {title}
      </Typography>
      <Typography variant="TMedium18" className="text-darkGrey1 text-center">
        {description}
      </Typography>
    </div>
  );
};

export default AuthViewsHeading;
