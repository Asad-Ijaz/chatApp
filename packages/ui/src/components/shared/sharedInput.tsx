import { useQueryParams } from "@/lib/helperFunction";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { MLPCloseIcon, MLPSearchIcon } from "./icons";
import { useState, FormEvent, useEffect, useRef } from "react";
import { Oval } from "react-loader-spinner";

interface SharedInputProps {
  onSubmit?: (value: string) => void;
  placeholder?: string;
  className?: string;
  handleCallBack?: (value: string) => void;
  isLoading?: boolean;
  currentSearchValue?: string;
}

const SharedInput = ({
  onSubmit,
  placeholder = "Search",
  className = "",
  handleCallBack,
  isLoading,
  currentSearchValue,
}: SharedInputProps) => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [searchLoading, setSearchLoading] = useState(false);
  const { updateParams, params, deleteParams } = useQueryParams();
  const prevSearchValueRef = useRef<string>("");
  const isInitialMount = useRef<boolean>(true);

  // Reset search loading when data fetch completes
  useEffect(() => {
    if (!isLoading) {
      setSearchLoading(false);
    }
  }, [isLoading, currentSearchValue]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onSubmit && searchValue.trim()) {
      onSubmit(searchValue.trim());
    }
  };

  // Initialize search value from URL params
  useEffect(() => {
    const queryText = params?.get("queryText");
    if (queryText) {
      setSearchValue(queryText);
      prevSearchValueRef.current = queryText;
      handleCallBack && handleCallBack(queryText);
    }
    isInitialMount.current = false;
  }, []);

  // Watch for when search value becomes empty and trigger API fetch
  useEffect(() => {
    // Skip on initial mount
    if (isInitialMount.current) {
      prevSearchValueRef.current = searchValue;
      return;
    }

    // If search value becomes empty (was not empty before)
    if (searchValue === "" && prevSearchValueRef.current !== "") {
      deleteParams(["queryText"]);
      handleCallBack && handleCallBack("");
    }

    // Update ref for next comparison
    prevSearchValueRef.current = searchValue;
  }, [searchValue, deleteParams, handleCallBack]);

  // Update query params only when Enter is pressed
  const handleSearch = () => {
    const trimmedValue = searchValue.trim();

    // Set loading state based on whether the search value is different from current
    // This prevents continuous loading when clicking search with the same value
    if (
      currentSearchValue !== undefined &&
      trimmedValue !== currentSearchValue.trim()
    ) {
      setSearchLoading(true);
    } else if (currentSearchValue === undefined) {
      // If currentSearchValue is not provided, always set loading
      setSearchLoading(true);
    }

    if (trimmedValue.length > 0) {
      updateParams({ queryText: trimmedValue });
      handleCallBack && handleCallBack(trimmedValue);
    } else {
      deleteParams(["queryText"]);
      handleCallBack && handleCallBack("");
    }
  };

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };
  const handleClear = () => {
    setSearchValue("");
    deleteParams(["queryText"]);
    handleCallBack && handleCallBack("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center  2xl:gap-[10px] gap-2 w-full ${className}`}
    >
      <div className="relative flex-1  xl:px-[10px] px-[6px] border border-black rounded-[30px] ">
        <div className="flex items-center">
          <Button
            type="button"
            size={"icon"}
            onClick={handleSearch}
            className="bg-primary cursor-pointer !h-8 !w-8    !min-w-0"
          >
            <MLPSearchIcon />
            {/* {searchLoading || isLoading ? (
              <Oval color="#fff" height={20} width={20} secondaryColor="#000" />
            ) : (
              <MLPSearchIcon />
            )} */}
          </Button>
          <Input
            placeholder={placeholder}
            className="w-full pr-6 !pl-3 !border-none      placeholder:!text-gray-500 bg-background"
            value={searchValue}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setSearchValue(e.target.value);
            }}
            onKeyDown={handleKeyDown}
          />
        </div>
        {searchValue && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-[10px] w-4 h-4 flex items-center justify-center   bg-loss rounded-full top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <MLPCloseIcon className="w-[12px] h-3 " color="red" />
          </button>
        )}
      </div>
    </form>
  );
};

export default SharedInput;
