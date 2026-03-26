import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { Input } from "@repo/ui/components/ui/input";
import { useState, useEffect } from "react";
import { useQueryParams } from "../../lib/hooks/helperHooks";

interface FilterOption {
  label: string;
  value: string | number;
}

interface SearchFilterProps {
  filterOptions?: FilterOption[];
  hideSearch?: boolean;
  inputLabelClass?: string;
  handleCallBack: (value: string) => void;
  isSelect?: boolean;
}

const SearchFilter: React.FC<SearchFilterProps> = ({
  filterOptions,
  hideSearch,
  inputLabelClass,
  handleCallBack,
  isSelect,
}) => {
  const [sort, setSort] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState<string>("");
  const { updateParams, params, deleteParams } = useQueryParams();

  // Initialize search value from URL params
  useEffect(() => {
    const queryText = params?.get("queryText");
    if (queryText) {
      setSearchValue(queryText);
    }
  }, []);

  // Update query params only when Enter is pressed
  const handleSearch = () => {
    if (searchValue.trim().length > 0) {
      updateParams({ queryText: searchValue.trim() });
      handleCallBack(searchValue.trim());
    } else {
      deleteParams(["queryText"]);
      handleCallBack("");
    }
  };

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <>
      {!isSelect && (
        <Select
          onValueChange={(e: string) => {
            setSort(e);
            handleCallBack(e);
          }}
          value={sort || ""}
        >
          <SelectTrigger
            //   labelClass="!hidden"
            className={`!pr-0  ${
              sort === null && "text-[#999999] italic"
            } capitalize flex-1 md:!min-w-[219px] !min-w-[120px] bg-white `}
          >
            <div className="flex items-center gap-2">
              <div className="flex max-w-[20px]">
                <img src="/Assets/Icons/filter.svg" />
              </div>
              <SelectValue placeholder="Select" className="min-w-max" />
            </div>
          </SelectTrigger>
          <SelectContent className="z-[9999999999] ">
            <SelectGroup>
              {filterOptions?.map((ls: FilterOption, index: number) => {
                return (
                  <SelectItem
                    className={`hover:!bg-primary 2xl:!py-4 !py-3 hover:!text-white  capitalize`}
                    key={index}
                    value={ls.value.toString()}
                  >
                    {ls.label}
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      {!hideSearch && (
        <Input
          icon={<Search className="w-5 h-5" color="#7D7D7D" />}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setSearchValue(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search (Press Enter to search)"
          // className="!pl-8"
          value={searchValue}
        />
      )}
    </>
  );
};

export default SearchFilter;
