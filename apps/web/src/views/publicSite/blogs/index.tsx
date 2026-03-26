"use client";
import React, { useState } from "react";
import { Navbar } from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import BlogCard from "@repo/ui/components/shared/blogCard";
import { Typography } from "@/components/shared/typography";
import BlogCardSkeleton from "@repo/ui/components/shared/skeletons/blogCardSkeleton";
import { useBlogs, useTumours } from "../../../lib/hooks/useBlogs";
import SharedInput from "@repo/ui/components/shared/sharedInput";
import { TablePagination } from "@repo/ui/components/shared/tablePagination";
import { useQueryParams } from "@/lib/helperFunction";
import Image from "next/image";
import { Checkbox } from "@repo/ui/components/ui/checkbox";
import { Button } from "@repo/ui/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@repo/ui/components/ui/sheet";
import { Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const BlogsView = () => {
  const { params, updateParams, deleteParams } = useQueryParams();
  const search = params.get("queryText") || "";
  const page = Number(params.get("page") || 1);
  const tumoursParam = params.get("tumours") || "";

  const { tumours, isLoading: tumoursLoading } = useTumours();

  const [selectedTumours, setSelectedTumours] = useState<string[]>(
    tumoursParam ? tumoursParam.split(",") : [],
  );

  const { blogs, isLoading, pagination } = useBlogs({
    search: search,
    page: page,
    limit: 10,
    ...(tumoursParam && { tumours: tumoursParam }),
  });

  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleApplyFilter = () => {
    if (selectedTumours.length > 0) {
      updateParams({ tumours: selectedTumours.join(","), page: "1" });
    } else {
      deleteParams(["tumours"]);
    }
    setIsSheetOpen(false);
  };

  const handleTumourChange = (checked: boolean | string, tumour: string) => {
    setSelectedTumours((prev) =>
      checked ? [...prev, tumour] : prev.filter((t) => t !== tumour),
    );
  };

  console.log(pagination, "pagination");
  return (
    <div className="bg-background  min-h-screen">
      <Navbar />
      <div className="flex flex-col 2xl:gap-10 lg:gap-8 gap-6">
        <div className="h-[230px]  flex items-center  jsutify-center w-full relative ">
          <div className="z-10 absolute flex items-center justify-center w-full h-full top-0 left-0 bg-black/70">
            <div className="w-full flex flex-col  items-center justify-between gap-5">
              <Typography
                variant="TBold36"
                className="!font-acorn !text-white "
              >
                Our Blogs
              </Typography>
              <div className=" max-w-[350px] w-full">
                <SharedInput
                  className="max-w-[400px] !bg-background rounded-[30px] "
                  placeholder="Search by title or tumour"
                  currentSearchValue={search}
                  isLoading={isLoading}
                />
              </div>
            </div>
          </div>
          <Image
            src="/assets/images/heroBanner.webp"
            alt="Blog banner"
            width={1920}
            height={1080}
            className="object-cover w-full h-full"
          />
        </div>
        <div className="container lg:flex lg:gap-8 pb-10 mt-8">
          {/* Mobile Filter Trigger */}
          <div className="lg:hidden flex justify-end mb-4">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="flex gap-2 items-center rounded-full"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[300px] p-6 pt-12 sm:w-[400px]"
              >
                <SheetHeader className="mb-6 text-left px-0">
                  <SheetTitle className="!text-2xl !font-bold">
                    Filter by Tumour
                  </SheetTitle>
                </SheetHeader>
                <FilterContent
                  tumours={tumours}
                  selectedTumours={selectedTumours}
                  handleTumourChange={handleTumourChange}
                  handleApplyFilter={handleApplyFilter}
                  isLoading={isLoading}
                  tumoursLoading={tumoursLoading}
                />
              </SheetContent>
            </Sheet>
          </div>

          {/* Sidebar Filters (Desktop) */}
          <div className="hidden lg:block w-[280px] shrink-0">
            <FilterContent
              tumours={tumours}
              selectedTumours={selectedTumours}
              handleTumourChange={handleTumourChange}
              handleApplyFilter={handleApplyFilter}
              isLoading={isLoading}
              tumoursLoading={tumoursLoading}
            />
          </div>

          <div className="flex-1 w-full min-w-0">
            {isLoading ? (
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 sm:grid-cols-2 grid-cols-1 2xl:grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-5">
                {Array.from({ length: 6 }).map((_, index) => (
                  <BlogCardSkeleton key={index} />
                ))}
              </div>
            ) : blogs?.length > 0 ? (
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 sm:grid-cols-2 grid-cols-1 2xl:grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-5">
                {blogs.map((item: any, index: number) => (
                  <BlogCard data={item} key={item?._id || index} />
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center py-20">
                <Typography variant="TMedium16" className="text-darkGrey">
                  No blogs found
                </Typography>
              </div>
            )}

            {/* {pagination?.totalPages >= 1 && ( */}
            <div className="flex justify-center mt-10">
              <TablePagination
                totalPages={pagination?.totalPages || 0}
                paginationItemClass=""
              />
            </div>
            {/* )} */}
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

type FilterContentProps = {
  tumours: string[];
  selectedTumours: string[];
  handleTumourChange: (checked: boolean | string, tumour: string) => void;
  handleApplyFilter: () => void;
  isLoading: boolean;
  tumoursLoading: boolean;
};

const FilterContent: React.FC<FilterContentProps> = ({
  tumours,
  selectedTumours,
  handleTumourChange,
  handleApplyFilter,
  isLoading,
  tumoursLoading,
}) => (
  <div className="lg:pb-6 sticky top-24 ">
    <Typography variant="TMedium18" className="mb-5 !font-bold hidden lg:block">
      Filter by Tumour
    </Typography>
    <div className="flex flex-col gap-4 lg:max-h-[350px] overflow-y-auto custom-scrollbar pr-2">
      {tumoursLoading ? (
        [1, 2, 3]?.map((_, index) => {
          return (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="w-6 h-6 rounded-md" />
              <Skeleton className="w-[200px] h-6 rounded-md" />
            </div>
          );
        })
      ) : tumours?.length <= 0 ? (
        <div className="flex items-center justify-center py-10">
          <Typography variant="TMedium16" className="text-darkGrey">
            No tumours found
          </Typography>
        </div>
      ) : (
        tumours?.map((tumour: string, index: number) => (
          <Checkbox
            key={index}
            label={tumour}
            checked={selectedTumours.includes(tumour)}
            onCheckedChange={(checked) => handleTumourChange(checked, tumour)}
          />
        ))
      )}
    </div>
    <Button
    variant={'outline'}
      size={`sm`}
      className="w-full max-w-max mt-8 rounded-[30px]"
      onClick={handleApplyFilter}
      loading={isLoading}
    >
      Apply Filter
    </Button>
  </div>
);

export default BlogsView;
