"use client";
import React, { useState, useRef, useEffect } from "react";
import Multiselect from "multiselect-react-dropdown";
import { ChevronDown, Search, X } from "lucide-react";
import { Typography } from "../shared/typography";
import { cn } from "../../lib/utils";
import { useWindowResize } from "@/lib/helperFunction";
interface MultiSelectProps {
  options?: any[];
  selectedValues?: any[];
  onSelect: (selectedList: any[], selectedItem: any) => void;
  onRemove: (selectedList: any[]) => void;
  placeholder?: string;
  customOption?: any;
  onCustomOptionClick?: () => void;
  error?: string;
  label?: string;
  labelClassName?: string;
  touched?: boolean;
  singleSelect?: boolean;
  selectionLimit?: number;
  closeOnSelect?: boolean;
  hidePlaceholder?: boolean;
}
const MultiSelect = ({
  options,
  selectedValues,
  onSelect,
  onRemove,
  placeholder,
  closeOnSelect,
  customOption,
  onCustomOptionClick,
  error,
  label,
  labelClassName,
  touched,
  singleSelect,
  selectionLimit,
  hidePlaceholder,
}: MultiSelectProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Default closeOnSelect to true if not provided, but allow explicit false
  const shouldCloseOnSelect =
    closeOnSelect !== undefined ? closeOnSelect : true;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
  };

  const handleSelect = (selectedList: any[], selectedItem: any) => {
    if (customOption && selectedItem?._id === customOption?._id) {
      selectedList?.pop();
      onCustomOptionClick && onCustomOptionClick();
    } else {
      onSelect(selectedList, selectedItem);
      // Manually close dropdown for singleSelect mode when closeOnSelect is true
      if (singleSelect && shouldCloseOnSelect) {
        // Blur the input to close the dropdown
        setTimeout(() => {
          const input = containerRef.current?.querySelector(
            "input"
          ) as HTMLInputElement;
          if (input) {
            input.blur();
          }
        }, 100);
      }
    }
  };

  // Detect focus on input inside multiselect
  useEffect(() => {
    const input = containerRef.current?.querySelector(
      "input"
    ) as HTMLInputElement;

    if (input) {
      const handleFocus = () => setIsFocused(true);
      const handleBlur = () => setIsFocused(false);

      input.addEventListener("focus", handleFocus);
      input.addEventListener("blur", handleBlur);

      return () => {
        input.removeEventListener("focus", handleFocus);
        input.removeEventListener("blur", handleBlur);
      };
    }
  }, []);
  const { width } = useWindowResize();

  return (
    <div className="relative flex flex-col gap-2 " ref={containerRef}>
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
      <div className="relative  ">
        <Multiselect
          selectionLimit={selectionLimit}
          showCheckbox={!singleSelect}
          showArrow={false}
          closeOnSelect={shouldCloseOnSelect}
          options={options}
          selectedValues={selectedValues}
          onSelect={handleSelect}
          onRemove={onRemove}
          onKeyPressFn={handleKeyDown}
          displayValue="name"
          placeholder={placeholder}
          hidePlaceholder={hidePlaceholder || false}
          className={` min-h-[40px]! xl:!min-h-[45px] text-[#000]   font-medium  px-5  bg-field  border-[#8D8D8B] rounded-[40px] border  outline-none text-sm 2xl:text-base    capitalize ${error && "!border-red-500"}`}
          style={{
            chips: {
              background: "white",
              whiteSpace: "normal",
              wordBreak: "break-word",
              overflowWrap: "break-word",
              // padding: '5px 8px 5px 12px',
              color: "#1E1E1E",
              borderRadius: "40px",
              // border: "1px solid var(--stroke)",
              margin: "0",
              fontSize: "14px",
            },
            searchBox: {
              border: "none",
              background: "transparent",
              // padding: '14px',
              height: `${width >= 1280 ? "45px" : "40px"}`,
              minHeight: "100%",
              borderRadius: "40px",

              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",

              gap: "8px",
              overflowX: "auto",
              // fontSize: "14px",
            },
            inputField: {
              flex: 1,
              minWidth: "0",
              color: "#000",
              padding: "0",
            },
            options: {
              color: "black",
            },
          }}
          // closeOnSelect={false}
          avoidHighlightFirstOption={true}
          customCloseIcon={
            <div className="text-loss ml-3 cursor-pointer!">
              <X className="h-4 w-4" />
            </div>
          }
        />
        {/* Icon (ChevronDown or Search) */}
        <div className="pointer-events-none absolute  top-[50%] translate-y-[-50%]   right-5 transform text-[#8D8D8B]">
          {/* {isFocused ? (
          <Search className="text-[#1e1e1e]" />
        ) : ( */}
          <ChevronDown size={16} />
          {/* )} */}
        </div>
      </div>

      <style>
        {`
        .multiselect-container li  {
            
            color: #ffffff !important;
          }
          .multiselect-container li:hover {
            background-color:  #292929 !important;
            color: #ffffff !important;
          }
          .multiselect-container input::placeholder {
            color: #8D8D8B !important;
          }
          .multiselect-container input::-webkit-input-placeholder {
            color: #8D8D8B !important;
          }
          .multiselect-container input::-moz-placeholder {
            color: #8D8D8B !important;
          }
          .multiselect-container input:-ms-input-placeholder {
            color: #8D8D8B !important;
          }
            .optionListContainer{
            padding: 10px !important;
            left:0px;

            border-radius:20px !important;
            background-color: #000 !important;
            overflow:hidden !important;
           
            }
            .optionContainer{
            border:none !important;
            }
        `}
      </style>
      {error && (
        <p className="text-red-500 !text-[11px]  ml-1 absolute -bottom-[18px] left-5">
          {error}
        </p>
      )}
    </div>
  );
};

export default MultiSelect;
