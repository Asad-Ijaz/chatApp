import React from "react";
import {
  Select,
  SelectItem,
  SelectContent,
  SelectValue,
  SelectTrigger,
} from "../ui/select";
import { cn } from "@/lib/utils";
import { Label } from "@radix-ui/react-dropdown-menu";

const SelectInput = ({
  options,
  value,
  onChange,
  label,
  placeholder,
  className,
  labelClassName,
  triggerClassName,
  contentClassName,
  itemClassName,
  placeholderClassName,
  error,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  itemClassName?: string;
  placeholderClassName?: string;
  label?: string;
  labelClassName?: string;
  error?: string;
}) => {
  return (
    <div className="relative ">
      {label && (
        <Label
          className={cn(
            " text-sm 2xl:text-base font-ttCommons font-medium !text-black mb-2 ",
            labelClassName
          )}
        >
          {label}
        </Label>
      )}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          chevronDownClassName="!text-[#8D8D8B]"
          placeholderClassName={placeholderClassName || "!text-[#8D8D8B]"}
          className={cn(
            " px-5  font-ttCommons  border-[1px] border-[#8D8D8B] bg-white   !text-[#8D8D8B] !font-medium   ",
            error && "border-red-500",
            triggerClassName
          )}
        >
          <SelectValue
            placeholder={placeholder}
            className=" text-sm font-acorn font-semibold "
          />
        </SelectTrigger>
        <SelectContent
          className={cn(
            " text-sm font-ttCommons font-semibold text-black ",
            contentClassName
          )}
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className={cn(
                " text-sm font-ttCommons font-semibold !text-black ",
                itemClassName
              )}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p className="absolute -bottom-[18px] left-5 text-red-500 !text-[11px] ml-1 mt-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default SelectInput;
