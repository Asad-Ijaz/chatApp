import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@repo/ui/components/ui/pagination";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useQueryParams } from "../../lib/hooks/helperHooks";

export const TablePagination = ({
  totalPages,
  paginationItemClass,
}: {
  totalPages: number;
  paginationItemClass: string;
}) => {
  const { updateParams, params } = useQueryParams();
  const page = params.get("page") || 1;
  const NumberPage = Number(page);
  const visiblePages = 1; // Number of visible pages before and after ellipses

  return (
    <>
      {totalPages > 1 && (
        <div className="py-2   ml-auto rounded-md max-w-max">
          <Pagination className={"select-none"}>
            <PaginationContent className="p-1 mx-auto rounded-md">
              <PaginationItem
                onClick={() =>
                  NumberPage > 1 &&
                  updateParams({ page: (NumberPage - 1).toString() })
                }
                className={`bg-primary text-white ${
                  NumberPage > 1
                    ? "  cursor-pointer"
                    : "text-[#123856]   cursor-not-allowed"
                }   px-2 py-1 rounded-[5px] mr-2 flex items-center justify-center`}
              >
                <ChevronLeft />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, index) => ({
                day: 5 * index + 1,
              })).map((_, index) => {
                if (
                  index < visiblePages || // Show first 'visiblePages' pages
                  index > totalPages - visiblePages - 1 || // Show last 'visiblePages' pages
                  (index > NumberPage - 1 - visiblePages - 1 &&
                    index <= NumberPage - 1 + visiblePages) // Show pages around the current page
                ) {
                  return (
                    <PaginationItem
                      key={index}
                      onClick={() => {
                        updateParams({ page: (index + 1).toString() });
                      }}
                      className={`${
                        index + 1 === NumberPage
                          ? "bg-primary text-black border-white"
                          : "bg-black/5 text-[#123856] hover:bg-gray-200"
                      } cursor-pointer font-medium border   px-3 py-1 flex items-center justify-center rounded-[5px] transition-colors ${paginationItemClass}`}
                    >
                      {index + 1}
                    </PaginationItem>
                  );
                } else if (
                  (index === visiblePages && NumberPage > visiblePages) || // Show ellipses before first visible page
                  (index === totalPages - visiblePages - 1 &&
                    NumberPage < totalPages - visiblePages) // Show ellipses after last visible page
                ) {
                  return (
                    <PaginationItem
                      key={index}
                      // disabled={true}
                      className="text-[#123856] bg-black/5 cursor-default  px-3 py-2 flex items-center justify-center text-sm rounded-[5px]"
                    >
                      ...
                    </PaginationItem>
                  );
                } else {
                  return null; // Hide other pages
                }
              })}
              <PaginationItem
                className={`bg-primary text-white ${
                  NumberPage < totalPages
                    ? "   cursor-pointer"
                    : " text-[#123856] cursor-not-allowed"
                }  px-2 py-1 rounded-[5px] mr-2 flex items-center justify-center`}
                onClick={() =>
                  NumberPage < totalPages &&
                  updateParams({ page: (NumberPage + 1).toString() })
                }
              >
                <ChevronRight />
                {/* <ArrowRight /> */}
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </>
  );
};
