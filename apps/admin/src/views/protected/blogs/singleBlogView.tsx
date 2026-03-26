"use client";
import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useSingleBlog } from "../../../lib/hooks/useBlogs";
import DetailPageNavbar from "@/components/shared/dashboardLayout/detailPageNavbar";
import SplashLoader from "@repo/ui/components/shared/splashLoader";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { Typography } from "@/components/shared/typography";
import { formatDate, normalizeQuillHtml } from "@/lib/helperFunction";
import parse from "html-react-parser";
import BlogMediaRenderer from "@repo/ui/components/shared/blogMediaRenderer";
const SingleBlogView = () => {
  const params = useParams();
  const router = useRouter();
  const id = params?.slug as string;

  const { blog, isLoading, isDataLoaded } = useSingleBlog(id);

  const breadCrumbOptions = React.useMemo(
    () => [
      { label: "Home", href: "/" },
      { label: "Blogs", href: "/blogs" },
      { label: blog?.slug || "Blog Post", href: `/blogs/${id}` },
    ],
    [blog?.slug, id],
  );

  const showLoader = isLoading && !isDataLoaded;
  const showNotFound = !blog && isDataLoaded && !isLoading;

  return (
    <>
      <DetailPageNavbar
        title={"Blog Details"}
        options={breadCrumbOptions}
        onSignOut={signoutHandler()?.handleSignOut}
        hideProfile={true}
      />
      <div className="2xl:px-[50px] md:px-[30px] px-4 py-10  mx-auto   max-w-[1500px] mx-auto">
        {showLoader ? (
          <div className="flex items-center justify-center py-20">
            <SplashLoader />
          </div>
        ) : showNotFound ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Typography variant="TMedium18">Blog post not found</Typography>
            <Typography
              className="text-primary cursor-pointer mt-4 hover:underline"
              onClick={() => router.push("/blogs")}
            >
              Back to Blogs listing
            </Typography>
          </div>
        ) : (
          <div className="flex flex-col gap-6 animate-in fade-in duration-500">
            <div className="flex flex-col gap-4">
              <Typography
                variant="TRegular32"
                className="!font-acorn !font-bold text-3xl md:text-4xl lg:text-5xl leading-tight"
              >
                {blog?.title}
              </Typography>
              <Typography
                variant="TRegular14"
                className="text-grey cursor-pointer"
              >
                {formatDate(blog?.createdAt)}
              </Typography>
            </div>
            {blog?.coverImage && (
              <BlogMediaRenderer
                url={blog.coverImage}
                alt={blog.title || "Blog cover"}
                className="w-full min-h-[480px] h-full rounded-2xl overflow-hidden group"
                priority
              />
            )}

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {blog?.tumours?.map((tumour: string, index: number) => (
                  <div
                    key={index}
                    className="bg-[#FEB5DF] text-black px-3 py-1 rounded-full text-xs font-semibold shadow-sm"
                  >
                    {tumour}
                  </div>
                ))}
              </div>

              {blog?.headline && (
                <Typography
                  variant="TRegular32"
                  className="text-darkGrey italic !font-bold"
                >
                  {blog.headline}
                </Typography>
              )}

              <div className="max-w-none text-black font-ttCommons blog-content break-words">
                {parse(normalizeQuillHtml(blog?.content || ""))}
              </div>

              {blog?.tags && blog.tags.length > 0 && (
                <div className="flex flex-col gap-3 mt-8 pt-6 border-t border-border/50">
                  <div className="flex flex-wrap gap-2">
                    {blog.tags.map((tag: string, index: number) => (
                      <div
                        key={index}
                        className="px-3 py-1 bg-primary/5 text-black rounded-md text-sm font-medium border border-primary/10 hover:bg-primary/10 transition-colors cursor-default"
                      >
                        #{tag}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SingleBlogView;
