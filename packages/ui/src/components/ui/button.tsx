"use client";
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { ThreeDots } from "react-loader-spinner";
const buttonVariants = cva(
  "flex inline-flex button   cursor-pointer text-sm 2xl:text-base items-center justify-center gap-2 whitespace-nowrap rounded-md transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive px-7 font-acorn rounded-[40px] font-semibold  ",
  {
    variants: {
      variant: {
        default: "bg-blue-900 text-white",
        outline: "border-[1px] border-grey text-black",
        gray: "border-[1px] border-grey text-black",
        secondaryBg: "bg-primary text-[#000]",
      },
      size: {
        default: "h-[45px] xl:h-[55px]",
        sm: "h-[40px] xl:h-[45px] ",
        icon: "!h-[36px] !rounded-full !p-0 xl:!h-[40px] !w-[36px] xl:!w-[40px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  children,
  className,
  variant,
  size,
  loading = false,
  loadingColor,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
    loadingColor?: string;
  }) {
  const Comp = asChild ? Slot : "button";
  const variantClasses = buttonVariants({ variant, size });
  const getLoadingColor = (variant: string | undefined | null) => {
    switch (variant) {
      case "default":
      case "continue":
      case "secondaryBg":
        return "#FFFFFF";
      case "outline":
      case "outlineBg":
      case "secondary":

      case "white":
        return "#0A2E6D"; // primary text color
      case "gray":
        return "#6B7280"; // darkGray text color
      default:
        return "#FFFFFF"; // default to white
    }
  };
  return (
    <Comp
      data-slot="button"
      className={cn(variantClasses, className)}
      {...props}
    >
      {loading ? (
        <ThreeDots
          width={24}
          height={25}
          color={loadingColor || getLoadingColor(variant) || "#FFFFFF"}
        />
      ) : (
        children
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
