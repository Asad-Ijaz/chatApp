import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPEyeOffIcon,
} from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import React from "react";

const QuestionCard = ({
  options,
  selectedOption,
  setSelectedOption,
  disabled = false,
  userAnswer,
  isCorrect,
  correctAnswerKey,
  isTestMode = false,
  isNotRelevant = false,
  onToggleNotRelevant,
}: {
  options: {
    key: string;
    text: string;
    isCorrect: boolean;
    isSelected: boolean;
  };
  selectedOption: string | null;
  setSelectedOption: (key: string) => void;
  disabled?: boolean;
  userAnswer?: string | null;
  isCorrect?: boolean;
  correctAnswerKey?: string;
  isTestMode?: boolean;
  isNotRelevant?: boolean;
  onToggleNotRelevant?: (key: string) => void;
}) => {
  // Check if this option is selected either by current selection or by userAnswer (after refresh)
  // Prioritize selectedOption over userAnswer when they differ (for answer changes)
  const isSelected =
    selectedOption === options.key ||
    (userAnswer === options.key && selectedOption === null);
  const isCorrectOption = options.key === correctAnswerKey;
  const hasAnswer = !!userAnswer;
  const showGreenBorder =
    hasAnswer && !isTestMode && isSelected && isCorrect === true;
  const showRedBorder =
    hasAnswer && !isTestMode && isSelected && isCorrect === false;
  const showCrossIcon =
    hasAnswer && !isTestMode && isSelected && isCorrect === false;
  const showBlackBorder = isTestMode && isSelected;
  const showCorrectAnswerCheck =
    hasAnswer &&
    !isTestMode &&
    isCorrect === false &&
    isCorrectOption &&
    !isSelected;
  let borderClass = "border-2 border-transparent";
  if (showGreenBorder) {
    borderClass = "border-2 border-accent3";
  } else if (showRedBorder) {
    borderClass = "border-2 border-red-500";
  } else if (showBlackBorder) {
    borderClass = "border-2 border-black";
  } else if (isSelected && !hasAnswer) {
    borderClass = "border-2 border-black";
  }

  const handleToggleNotRelevant = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleNotRelevant && !disabled) {
      onToggleNotRelevant(options.key);
    }
  };

  return (
    <div
      className={`group p-4 flex items-center justify-between gap-4 transition-all duration-300 2xl:min-h-[56px] min-h-12  rounded-[10px] bg-[#FBF4E6] ${disabled ? "cursor-not-allowed  " : "cursor-pointer"} ${!disabled && !hasAnswer && "hover:border-black"} ${borderClass} ${isNotRelevant ? "opacity-50 grayscale" : ""}`}
      onClick={() => !disabled && setSelectedOption(options.key)}
    >
      <div className="flex items-center gap-4  ">
        <div
          className={`w-[24px]   h-[24px] rounded-full flex items-center justify-center transition-all duration-300 ${!disabled && !hasAnswer && "group-hover:bg-black"} ${isSelected ? "bg-black" : "bg-card"} ${isNotRelevant ? "bg-gray-300" : ""}`}
        >
          <Typography
            variant="TMedium14"
            className={`!font-arial text-[#616161] transition-all duration-300 ${!disabled && !hasAnswer && "group-hover:text-white"} ${isSelected ? "text-white" : ""} ${isNotRelevant ? "text-gray-500" : ""}`}
          >
            {options.key}
          </Typography>
        </div>
        <Typography
          variant="TRegular16"
          className={`flex-1 !font-arial ${isNotRelevant ? "text-gray-500" : ""}`}
        >
          {options.text}
        </Typography>
      </div>
      {/* Show check icon for selected correct answer */}
      {isSelected && showGreenBorder && (
        <div
          className={`w-[24px]   h-[24px] rounded-full flex items-center justify-center   bg-[#C5D786]`}
        >
          <MLPCheckIcon color="#000" />
        </div>
      )}
      {/* Show cross icon for selected wrong answer */}
      {showCrossIcon && (
        <div
          className={`w-[24px]  h-[24px] rounded-full flex items-center justify-center   bg-red-500`}
        >
          <MLPCloseIcon color="#fff" className="!size-[14px]" />
        </div>
      )}
      {/* Show check icon on correct answer when user answered wrong */}
      {showCorrectAnswerCheck && (
        <div
          className={`w-[24px]   h-[24px] rounded-full flex items-center justify-center   bg-[#C5D786]`}
        >
          <MLPCheckIcon color="#000" />
        </div>
      )}
      {/* Show not relevant toggle button */}
      {onToggleNotRelevant && !hasAnswer && (
        <button
          onClick={handleToggleNotRelevant}
          className={`w-[24px] h-[24px] rounded-full flex items-center justify-center transition-all duration-300 ${
            isNotRelevant
              ? "bg-gray-400 hover:bg-gray-500"
              : "bg-gray-200 hover:bg-gray-300"
          } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
          title={isNotRelevant ? "Mark as relevant" : "Mark as not relevant"}
          disabled={disabled}
        >
          {isNotRelevant ? (
            <MLPEyeOffIcon color="#fff" className="!size-[14px]" />
          ) : (
            <div className="w-[14px] h-[14px] border-2 border-gray-500 rounded-full" />
          )}
        </button>
      )}
    </div>
  );
};

export default QuestionCard;
