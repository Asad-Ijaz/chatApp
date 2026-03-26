import React from "react";
import { cn } from "../../lib/utils";

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
  as?: React.ElementType;
  variant?:
    | "TSemibold72"
    | "TSemibold40"
    | "TBold36"
    | "TSemibold36"
    | "TRegular32"
    | "TRegular20"
    | "TSemibold20"
    | "TMedium18"
    | "TSemibold18"
    | "TPageHeading24"
    | "TMedium16"
    | "TRegular16"
    | "TSemibold16"
    | "TRegular24"
    | "TSemibold24"
    | "TMedium14"
    | "TRegular14"
    | "TSemibold14"
    | "TRegularCaption";
}

const typographyVariants = {
  TSemibold72: {
    className:
      " xl:text-[54px] lg:text-[44px]  md:text-3xl text-4xl     font-semibold 2xl:!leading-[72px]  xl:!leading-[70px] font-ttCommons ",
    defaultElement: "h1",
  },
  TSemibold40: {
    className:
      "2xl:text-[40px] sm:text-3xl text-[32px] font-semibold leading-auto font-ttCommons",
    defaultElement: "h2",
  },
  TBold36: {
    className:
      "2xl:text-[36px] lg:text-[28px] text-2xl font-bold leading-auto font-ttCommons",
    defaultElement: "h3",
  },
  TSemibold36: {
    className:
      "2xl:text-[36px] lg:text-[28px] text-2xl font-semibold leading-auto font-ttCommons",
    defaultElement: "h3",
  },
  TRegular32: {
    className:
      "2xl:text-[32px] lg:text-[28px] text-2xl font-normal leading-auto font-ttCommons",
    defaultElement: "h3",
  },
  TRegular20: {
    className:
      "2xl:text-xl md:text-lg text-base font-regular leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TSemibold20: {
    className:
      "2xl:text-xl md:text-lg text-base font-semibold leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TMedium18: {
    className: "2xl:text-lg text-base font-medium leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TSemibold18: {
    className:
      "2xl:text-lg text-base font-semibold leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TPageHeading24: {
    className: "2xl:text-2xl sm:text-xl text-lg font-medium leading-auto",
    defaultElement: "h4",
  },
  TMedium16: {
    className: "2xl:text-base text-sm font-medium font-ttCommons leading-auto",
    defaultElement: "p",
  },
  TRegular16: {
    className: "2xl:text-base text-sm font-normal leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TSemibold16: {
    className:
      "2xl:text-base text-sm font-semibold leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TRegular24: {
    className:
      "2xl:text-2xl sm:text-xl text-lg font-normal leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TSemibold24: {
    className:
      "2xl:text-2xl sm:text-xl text-lg font-semibold leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TMedium14: {
    className: "sm:text-sm text-xs font-medium leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TSemibold14: {
    className: "sm:text-sm text-xs font-semibold leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TRegular14: {
    className: "sm:text-sm text-xs font-normal leading-auto font-ttCommons",
    defaultElement: "p",
  },
  TRegularCaption: {
    className: "text-xs font-normal leading-auto font-ttCommons",
    defaultElement: "p",
  },
};

export function Typography({
  variant = "TRegular16",
  className,
  as,
  ...props
}: TypographyProps) {
  const variantConfig = typographyVariants[variant] || typographyVariants["TRegular16"];
  const Component = as || variantConfig?.defaultElement || "p";

  return (
    <Component className={cn(variantConfig?.className, className)} {...props} />
  );
}

// Export individual functions for backward compatibility
export function TSemibold72(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TSemibold72" {...props} />;
}

export function TSemibold40(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TSemibold40" {...props} />;
}

export function TMedium18(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TMedium18" {...props} />;
}

export function TPageHeading24(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TPageHeading24" {...props} />;
}

export function TMedium16(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TMedium16" {...props} />;
}

export function TRegular16(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TRegular16" {...props} />;
}

export function TSemibold16(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TSemibold16" {...props} />;
}

export function TRegular24(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TRegular24" {...props} />;
}

export function TMedium14(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TMedium14" {...props} />;
}

export function TBold36(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TBold36" {...props} />;
}

export function TRegular20(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TRegular20" {...props} />;
}
export function TSemibold20(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TSemibold20" {...props} />;
}

export function TRegular32(props: Omit<TypographyProps, "variant">) {
  return <Typography variant="TRegular32" {...props} />;
}
