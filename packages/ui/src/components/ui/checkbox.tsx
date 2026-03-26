"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

import { cn } from "@/lib/utils";
import { Typography } from "../shared/typography";

function Checkbox({
  className,
  label,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & { label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-[10px]">
      <CheckboxPrimitive.Root
        data-slot="checkbox"
        className={cn(
          "border-grey bg-background data-[state=checked]:bg-primary dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive peer size-4 h-5 w-5 shrink-0 rounded-[6px] border outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:text-black  h-6  w-6",
          className,
        )}
        {...props}
      >
        <CheckboxPrimitive.Indicator
          data-slot="checkbox-indicator"
          className="flex items-center justify-center text-current transition-none"
        >
          {/* <CheckIcon className="size-5" /> */}
          <svg
            width="12"
            height="10"
            viewBox="0 0 12 10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1 5.25977L4 8.25977L11 1.25977"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <Typography
        variant={"TRegular16"}
        className="text-darkGrey capitalize select-none! font-medium!"
      >
        {label}
      </Typography>
    </label>
  );
}

export { Checkbox };
