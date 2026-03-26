import { Typography } from "@/components/shared/typography";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import ImageWithModal from "@/components/shared/imageWithModal";
import { isValidImageUrl, normalizeQuillHtml } from "@repo/ui/lib/helperFunction";
import parse from "html-react-parser";

const TumourAnswerContent = ({ currentCard }: { currentCard: any }) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [currentCard]);
  console.log(currentCard, "@currentCard");
  const correctAnswer = currentCard?.question?.optionsForAnswer?.find(
    (option: any) => {
      return option.key === currentCard?.question?.correctAnswer;
    }
  );
  return (
    <div className="relative w-full h-full   ">
      <div className=" w-full      relative z-30 bg-background   justify-between    gap-10    mx-auto flex flex-col      rounded-[24px] ">
        <div className="     py-5 px-4  w-full    ">
          <div className="flex flex-col justify-start h-full gap-[30px]  ">
            <div
              className={`flex flex-col justify-between   gap-10 transition-all duration-300 ease-out ${
                isAnimating
                  ? "opacity-0 transform translate-y-4 scale-95"
                  : "opacity-100 transform translate-y-0 scale-100"
              }`}
            >
              <div className="flex flex-col gap-5">
                <Typography variant="TSemibold18" className=" !font-acorn ">
                  Correct Answer:
                </Typography>

                <Typography variant="TMedium18" className=" ">
                  {`${correctAnswer?.key}: ${correctAnswer?.text}`}
                </Typography>
              </div>
              {(() => {
                // Filter and validate media items first
                const validMediaItems =
                  currentCard?.question?.mediaForAnswer
                    ?.filter((item: any) => {
                      if (item?.type === "image" && item?.url) {
                        return isValidImageUrl(item.url);
                      }
                      return false;
                    })
                    .map((item: any, index: number) => ({
                      ...item,
                      imageUrl: item.url.trim(),
                      index,
                    })) || [];

                // Only render grid if there are valid items
                if (validMediaItems.length === 0) {
                  return null;
                }

                return (
                  <div className="grid mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                    {validMediaItems.map((item: any) => {
                      // Check if URL is external (starts with http:// or https://)
                      const isExternalUrl =
                        item.imageUrl.startsWith("http://") ||
                        item.imageUrl.startsWith("https://");

                      // Use stable key: _id, url, or index
                      const stableKey =
                        item?._id ||
                        `${item.imageUrl}-${item.index}` ||
                        `media-${item.index}`;

                      // Use ImageWithModal for all images
                      return (
                        <div
                          key={stableKey}
                          className="max-w-[240px] rounded-[8px] overflow-hidden w-full"
                        >
                          <ImageWithModal
                            src={item.imageUrl}
                            alt={item?.title || "Question image"}
                            width={240}
                            height={240}
                            className="object-cover w-full h-full"
                            isExternalUrl={isExternalUrl}
                            onError={(e) => {
                              console.error(
                                "Image failed to load:",
                                item.imageUrl
                              );
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
              <div className="flex flex-col 2xl:gap-5 gap-3">
                <Typography variant="TSemibold18" className=" !font-acorn ">
                  Explanation:
                </Typography>
                <div className="flex flex-col gap-[5px]">
                  {/* <Typography variant="TMedium16" className=" ">
                  Chamber:
                </Typography> */}
                  <Typography variant="TMedium18" className=" ">
                  {parse(normalizeQuillHtml(currentCard?.question?.explanation))}
                  </Typography>
                </div>
              </div>
              {/* source */}
              {/* {currentCard?.question?.source && (
              <div className="flex flex-col 2xl:gap-5 gap-3">
                <Typography variant="TSemibold18" className=" !font-acorn ">
                  Source:
                </Typography>
                <div className="flex items-center gap-6 2xl:gap-10 flex-wrap">
                  <Typography variant="TRegular16" className=" ">
                    {currentCard?.question?.source}
                  </Typography>
                </div>
              </div>
            )} */}
              {/* url links */}
              {currentCard?.question?.urlLink?.length > 0 && (
                <div className="flex flex-col 2xl:gap-5 gap-3">
                  <Typography variant="TSemibold18" className=" !font-acorn ">
                    URL Links:
                  </Typography>
                  <div className="flex items-center gap-6 2xl:gap-10 flex-wrap">
                    {currentCard?.question?.urlLink?.map(
                      (link: string, index: number) => {
                        // Validate URL before rendering Link
                        let validUrl: string | null = null;
                        try {
                          if (!link || typeof link !== "string") {
                            return null;
                          }
                          const trimmedLink = link.trim();
                          if (!trimmedLink || trimmedLink === "") {
                            return null;
                          }

                          // Validate URL format
                          try {
                            // For relative URLs (starting with /), they're valid for Next.js Link
                            const isRelativeUrl = trimmedLink.startsWith("/");
                            // For external URLs, validate using URL constructor
                            if (isRelativeUrl) {
                              validUrl = trimmedLink;
                            } else {
                              new URL(trimmedLink);
                              validUrl = trimmedLink;
                            }
                          } catch (urlError) {
                            // Invalid URL format - skip rendering
                            console.error("Invalid URL format:", trimmedLink);
                            return null;
                          }
                        } catch (error) {
                          // Invalid URL - skip rendering
                          console.error("Error validating URL:", error);
                          return null;
                        }

                        if (!validUrl) {
                          return null;
                        }

                        return (
                          <Link
                            key={`url-link-${index}`}
                            href={validUrl}
                            className="text-base text-[#317DF4] font-medium font-ttCommons "
                          >
                            {link}
                          </Link>
                        );
                      }
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TumourAnswerContent;
