import { Input } from "@repo/ui/components/ui/input";
import { useState, useEffect, useCallback, useRef } from "react";

const QuestionOptionsInput = ({
  values,
  setValues,
  errors,
  touched,
}: {
  values: any;
  setValues: (values: any) => void;
  errors?: any;
  touched?: any;
}) => {
  // Get the first question's options (for modal use case - single question)
  const question = values?.questions?.[0];
  const initialOptions = question?.options || [];

  // Normalize initial options to strings
  const normalizeOptions = (options: any[]): string[] => {
    return options.map((opt) => {
      if (typeof opt === "string") return opt;
      if (typeof opt === "object" && opt !== null) {
        return (opt as any)?.text || (opt as any)?.value || "";
      }
      return String(opt || "");
    });
  };

  // Use local state for immediate UI updates
  const [localOptions, setLocalOptions] = useState<string[]>(
    normalizeOptions(initialOptions)
  );
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialMount = useRef(true);

  // Sync local state when values prop changes (e.g., from form reset)
  useEffect(() => {
    if (!isInitialMount.current) {
      setLocalOptions(normalizeOptions(initialOptions));
    }
    isInitialMount.current = false;
  }, [initialOptions]);

  // Sync formik state when local options change (debounced)
  useEffect(() => {
    // Skip on initial mount
    if (isInitialMount.current) {
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Only update if local state differs from prop
    if (JSON.stringify(localOptions) !== JSON.stringify(initialOptions)) {
      timeoutRef.current = setTimeout(() => {
        // Use requestAnimationFrame to ensure this runs after render
        requestAnimationFrame(() => {
          const updatedQuestions = [...values?.questions];
          updatedQuestions[0] = {
            ...updatedQuestions[0],
            options: localOptions,
          };

          setValues({
            questions: updatedQuestions,
          });
        });
      }, 100); // Reduced debounce for better responsiveness
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [localOptions, values?.questions, setValues, initialOptions]);

  // Handle option change - only update local state
  const handleOptionChange = useCallback(
    (optionIndex: number, value: string) => {
      // Update local state immediately for responsive UI
      setLocalOptions((prev) => {
        const updated = [...prev];
        updated[optionIndex] = value;
        return updated;
      });
    },
    []
  );

  const questionType = question?.questionType || "";

  // Only show options for MCQ type
  if (questionType !== "mcq" && questionType !== "MULTIPLE_CHOICE") {
    return null;
  }

  const optionLabels = ["A", "B", "C", "D", "E"];

  return (
    <div className="flex flex-col gap-4">
      <label className="text-sm font-semibold text-foreground block">
        Options for Answer
      </label>
      <div className="flex flex-col gap-4 px-10">
        {optionLabels?.map((label, index) => {
          // currentValue is always a string since localOptions is normalized
          const currentValue = localOptions[index] || "";

          // For option E (index 4), it's optional - don't show as error
          // For options A-D (indices 0-3), show validation error if empty
          const isOptionE = index === 4;
          const isEmpty = currentValue.trim() === "";

          // Only show error for A-D if empty, not for E
          const hasError =
            !isOptionE && isEmpty
              ? Array?.isArray(errors) && errors?.[index]
                ? errors?.[index]
                : Array?.isArray(errors?.questions?.[0]?.options) &&
                    errors?.questions?.[0]?.options?.[index]
                  ? errors?.questions?.[0]?.options?.[index]
                  : undefined
              : undefined;

          return (
            <div key={index} className="relative">
              <Input
                type="text"
                label={`Option ${label}`}
                placeholder={`Enter option ${label}`}
                className="bg-background"
                value={currentValue}
                onChange={(e) => {
                  handleOptionChange(index, e.target.value);
                }}
                error={hasError}
              />
              {/* Show "optional" text for option E when empty (not as an error) */}
              {isOptionE && isEmpty && !hasError && (
                <p className="text-red-500 !text-[11px]  pl-4 ">Optional</p>
              )}
            </div>
          );
        })}
      </div>
      {typeof errors === "string" && (
        <span className="text-red-500 text-sm">{errors}</span>
      )}
    </div>
  );
};
export default QuestionOptionsInput;
