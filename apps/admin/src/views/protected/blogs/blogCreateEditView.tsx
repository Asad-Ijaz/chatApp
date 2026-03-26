"use client";
import React, { useState } from "react";
import { useSingleBlog } from "../../../lib/hooks/useBlogs";
import { CALLBACK_STATUS } from "../../../lib/utils/const";
import ToastController from "../../../lib/controllers/toastController";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import DetailPageNavbar from "@/components/shared/dashboardLayout/detailPageNavbar";
import BlogForm from "./blogForm";
import SplashLoader from "@repo/ui/components/shared/splashLoader";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { Typography } from "@/components/shared/typography";
import { capitalize } from "@/lib/helperFunction";

const BlogCreateEditView = () => {
  const [processing, setProcessing] = useState(false);
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const slug = params?.slug as string;
  const id = searchParams.get("id");
  const { blog, isLoading, createBlogHandler, updateBlogHandler, isDataLoaded } = useSingleBlog(id);

  const isEdit = slug === "update" && !!id;
  const pageTitle = isEdit ? "Edit Blog Post" : "Create New Blog";

  const breadCrumbOptions = [
    { label: "Home", href: "/" },
    { label: "Blogs", href: "/blogs" },
    { label: pageTitle, href: id ? `/blogs/update?id=${id}` : "/blogs/create" },
  ];

  const functionCallBack: Record<string, (payload: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      ToastController.success(payload);
      router.push("/blogs");
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };

  const handleFormSubmit = (values: any) => {
    if (isEdit && id) {
      updateBlogHandler(id, values, (status: string, data?: any) => {
        const callback = functionCallBack[status];
        callback && callback(data);
      });
    } else {
      createBlogHandler(values, (status: string, data?: any) => {
        const callback = functionCallBack[status];
        callback && callback(data);
      });
    }
  };

  const showLoader = isEdit && isLoading && !isDataLoaded;

  return (
    <>
      {showLoader && <SplashLoader />}
      <div className="min-h-screen  " style={{ display: showLoader ? "none" : "block" }}>
        <DetailPageNavbar
          title={pageTitle}
          options={breadCrumbOptions}
          onSignOut={signoutHandler()?.handleSignOut}
          hideProfile={true}
        />
        <div className="2xl:px-[50px] px-[30px] py-10 w-full">
          
          
          <BlogForm
            data={isEdit ? blog : null}
            processing={processing}
            onSubmit={handleFormSubmit}
            onCancel={() => router.push("/blogs")}
            buttonText={isEdit ? "Update Post" : "Publish Blog"}
          />
        </div>
      </div>
    </>
  );
};

export default BlogCreateEditView;
