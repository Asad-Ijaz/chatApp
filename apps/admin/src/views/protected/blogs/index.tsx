"use client";

import React, { useState } from "react";
import { useQueryParams } from "../../../lib/hooks/helperHooks";
import DashboardNavbarV2 from "@/components/shared/dashboardLayout/dashboardNavabarV2";
import { useBlogs } from "../../../lib/hooks/useBlogs";
import { CALLBACK_STATUS } from "../../../lib/utils/const";
import ToastController from "../../../lib/controllers/toastController";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
import { Typography } from "@/components/shared/typography";
import BlogCardSkeleton from "@repo/ui/components/shared/skeletons/blogCardSkeleton";
import { adminDashboardLinks } from "@/components/shared/dashboardLayout/dashboardLinks";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useRouter } from "nextjs-toploader/app";
import BlogCard from "@/components/shared/blogCard";
import { TablePagination } from "../../../components/shared/tablePagination";


const BlogsView = () => {
  const { params, updateParams } = useQueryParams();
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const searchValue = params?.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "desc";
  const page = Number(params?.get("page") || 1);
  const [modal, setModal] = useState<{ type: string; data: any } | null>(null);
  const [filters, setFilters] = useState<{ sortBy: string }>({ sortBy });

  const {
    blogs,
    isLoading,
    pagination,
    deleteBlogHandler,
  } = useBlogs({
    page: page,
    limit: 10,
    search: searchValue,
    sortBy,
  });

  const functionCallBack: Record<string, (payload: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      ToastController.success(payload);
      setModal(null);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };

  const handleCreateBlog = () => {
    router.push("/blogs/create");
  };

  const handleUpdateBlog = (id: string) => {
    router.push(`/blogs/update?id=${id}`);
  };

  const handleDeleteBlog = (id: string) => {
    deleteBlogHandler(id, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  const buttonChild = (
    <>
      <span className="text-white mt-1"> + Create New Blog</span>
    </>
  );

  return (
    <>
      <DashboardNavbarV2
        title="Blogs"
        onSearch={(value: string) => {
          // Search is handled by SharedInput updating URL params
        }}
        searchPlaceholder="Search by title or tumour"
        filters={filters}
        setFilters={(newFiltersOrUpdater) => {
          setFilters((prevFilters) => {
            const newFilters =
              typeof newFiltersOrUpdater === "function"
                ? newFiltersOrUpdater(prevFilters)
                : newFiltersOrUpdater;
            updateParams({ sortBy: newFilters.sortBy });
            return newFilters;
          });
        }}
        buttonChild={buttonChild && buttonChild}
        onButtonClick={handleCreateBlog}
        sideBarLinks={adminDashboardLinks()}
        onSignOut={signoutHandler().handleSignOut}
        isLoading={isLoading || processing}
        currentSearchValue={searchValue}
        hideProfile={true}
      />
      <div className="2xl:px-[50px] md:px-[30px] px-4 py-5">
        <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
          {isLoading ? (
            <div className="grid w-full grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 2xl:gap-5">
              {Array.from({ length: 6 }).map((_, index) => (
                <BlogCardSkeleton key={index} />
              ))}
            </div>
          ) : blogs?.length > 0 ? (
            <div className="grid sm:grid-cols-2 grid-cols-1 lg:grid-cols-3 2xl:grid-cols-[repeat(auto-fill,minmax(490px,1fr))] gap-5">
              {blogs?.map((item: any, index: number) => {
                return (
                  <BlogCard
                    onRemove={(id: string) =>
                      setModal({ type: "DELETE_BLOG", data: item })
                    }
                    onUpdate={(id: string) => handleUpdateBlog(id)}
                    data={item}
                    key={index}
                    threeDots={true}
                  />
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
              <Typography
                variant="TMedium16"
                className="text-darkGrey !font-acorn"
              >
                No blogs found
              </Typography>
            </div>
          )}
        </div>

        {pagination?.totalPages > 1 && (
          <div className="flex justify-center mt-10">
            <TablePagination
              totalPages={pagination?.totalPages || 0}
              paginationItemClass=""
            />
          </div>
        )}
      </div>

      {modal?.type === "DELETE_BLOG" && (
        <ConfirmationModal
          isOpen={modal?.type === "DELETE_BLOG"}
          title="Delete Blog"
          text={`Are you sure you want to delete "${modal?.data?.title}" blog?`}
          buttonText="Delete"
          onDelete={() => handleDeleteBlog(modal?.data?._id)}
          loading={processing}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
};

export default BlogsView;
