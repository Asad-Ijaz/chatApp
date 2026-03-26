"use client";
import * as React from "react";

import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { MLPEyeOffIcon } from "../shared/icons";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  inputWrapperClassName?: string;
  iconClassName?: string;
  icon?: React.ReactNode;
  label?: string;
  labelClassName?: string;
  error?: string;
  errorClassName?: string;
  labelInputWrapperClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      inputWrapperClassName,
      icon,
      iconClassName,
      type,
      label,
      labelClassName,
      placeholder,
      error,
      errorClassName,
      value,
      labelInputWrapperClassName,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPasswordType = type === "password";

    const togglePasswordVisibility = () => {
      setShowPassword((prev) => !prev);
    };

    return (
      <div
        className={`space-y-[8px] text-left relative w-full  ${labelInputWrapperClassName}`}
      >
        {label && (
          <p
            className={cn(
              " text-sm 2xl:text-base font-ttCommons font-medium text-black",
              labelClassName
            )}
          >
            {label}
          </p>
        )}

        <div
          className={cn(
            "relative flex items-center gap-3 w-full",
            inputWrapperClassName
          )}
        >
          {icon && (
            <div
              className={cn(
                "absolute left-5 text-gray-300 flex items-center pointer-events-none",
                iconClassName
              )}
            >
              {icon}
            </div>
          )}
          <input
            type={isPasswordType && showPassword ? "text" : type}
            placeholder={placeholder}
            className={cn(
              "flex h-[40px] xl:h-[45px] w-full  !text-[#000]   font-medium rounded-[40px] px-5  border font-ttCommons  border-[#8D8D8B]    pr-[20px] py-2   hover:outline-none   bg-field   outline-none text-sm 2xl:text-base  placeholder:text-[#8D8D8B]",
              icon && "pl-[50px]",
              isPasswordType && "pr-[56px]",
              className,
              error && "!border-red-500"
            )}
            ref={ref}
            {...props}
            value={value ?? ""}
          />
          {isPasswordType && (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-5 text-gray5 flex items-center text-black   hover:text-gray4 transition-colors"
              tabIndex={-1}
            >
              {showPassword ? (
                <MLPEyeOffIcon className="h-6 w-6 " />
              ) : (
                <Eye className="h-6 w-6 text-grey" />
              )}
            </button>
          )}
        </div>
        {error && (
          <p
            className={cn(
              `text-red-500 !text-[11px]  ml-1 absolute ${icon ? "-bottom-[18px]" : "-bottom-[18px]"} left-5`,
              errorClassName
            )}
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
