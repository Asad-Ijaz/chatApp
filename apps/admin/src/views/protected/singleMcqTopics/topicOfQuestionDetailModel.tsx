import ModelBox from "@/components/shared/modelBox";
import { Typography } from "@/components/shared/typography";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import parse from "html-react-parser";
import { isValidImageUrl, normalizeQuillHtml } from "@repo/ui/lib/helperFunction";
const TopicOfQuestionDetailModel = ({
  isOpen,
  onClose,
  data,
}: {
  isOpen?: boolean;
  onClose: () => void;
  data?: any;
}) => {
  console.log(data, "@data");
  return (
    <ModelBox open={isOpen || false} onClose={onClose} title="Question Detail">
      <div className="flex flex-col  justify-end   gap-[30px]  ">
        <div
          className={`flex flex-col  mt-3  gap-[16px] transition-all duration-300 ease-out 
                   `}
        >
          <div className="flex flex-col 2xl:gap-3 gap-2">
            <div className="flex flex-row justify-between items-center gap-2">
              <Typography
                variant="TSemibold14"
                className=" !font-arial text-darkGrey "
              >
                {`  ${data?.uniqueId || ""}`}
              </Typography>
              <div className="flex items-center gap-2">
                {data?.topic && (
                  <div className=" ">
                    <div className="!bg-[#FEB5DF] border border-primay w-full sm:w-auto    h-[28px] rounded-[20px] px-2 justify-center flex items-center gap-[8px]">
                      <Typography
                        variant="TRegularCaption"
                        className="pt-[2px] !font-acorn flex-1 text-black text-center"
                      >
                        {data?.topic?.name}
                      </Typography>
                    </div>
                  </div>
                )}
                {data?.isMiscellaneous && (
                  <div className="!bg-primary/50 border border-primary    w-auto    h-[28px] rounded-[20px] px-4 justify-center flex items-center gap-[8px]">
                    <Typography
                      variant="TMedium14"
                      className="pt-[2px] !font-acorn flex-1 text-black text-center"
                    >
                      Miscellaneous
                    </Typography>
                  </div>
                )}
              </div>
            </div>
            <Typography variant="TSemibold18" className="     ">
              Question:
            </Typography>
            <Typography variant="TMedium18" className="!font-arial">
              <div className="ql-snow qlsnowEditor">
                <div className="ql-editor !p-0">
                  {parse(normalizeQuillHtml(data?.questionText || ""))}
                </div>
              </div>
            </Typography>
            {(() => {
              // Filter valid images first
              const validImages = data?.mediaForQuestion?.filter(
                (item: any) => {
                  if (item?.type === "image" && item?.url) {
                    return isValidImageUrl(item.url);
                  }
                  return false;
                }
              );

              // Only render grid if there are valid images
              if (validImages && validImages.length > 0) {
                return (
                  <div className="grid  mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                    {validImages.map((item: any, index: number) => {
                      const imageUrl = item.url.trim();
                      const isExternalUrl =
                        imageUrl.startsWith("http://") ||
                        imageUrl.startsWith("https://");

                      const stableKey =
                        item?._id || `${imageUrl}-${index}` || `media-${index}`;

                      // Use Image for all images
                      if (isExternalUrl) {
                        return (
                          <div
                            key={stableKey}
                            className="bg-card border-2 border-black relative max-w-[240px] rounded-[8px] overflow-hidden w-full aspect-square"
                          >
                            <Image
                              src={imageUrl}
                              alt={item?.title || "Question image"}
                              fill
                              className="object-cover"
                              unoptimized={true}
                            />
                          </div>
                        );
                      }

                      return (
                        <div
                          key={stableKey}
                          className="bg-card border-2 border-black   max-w-[240px] rounded-[8px] overflow-hidden   w-full  "
                        >
                          <Image
                            src={imageUrl}
                            alt={item?.title || "Question image"}
                            width={240}
                            height={140}
                            className="object-cover w-full h-full"
                            onError={(e) => {
                              console.error("Image failed to load:", imageUrl);
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              }
              return null;
            })()}{" "}
            {(() => {
              // Filter valid images first
              const validImages = data?.mediaForAnswer?.filter((item: any) => {
                if (item?.type === "image" && item?.url) {
                  return isValidImageUrl(item.url);
                }
                return false;
              });

              // Only render grid if there are valid images
              if (validImages && validImages.length > 0) {
                return (
                  <div className="grid  mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                    {validImages.map((item: any, index: number) => {
                      const imageUrl = item.url.trim();
                      const isExternalUrl =
                        imageUrl.startsWith("http://") ||
                        imageUrl.startsWith("https://");

                      const stableKey =
                        item?._id || `${imageUrl}-${index}` || `media-${index}`;

                      // Use Image for all images
                      if (isExternalUrl) {
                        return (
                          <div
                            key={stableKey}
                            className="bg-card relative max-w-[240px] rounded-[8px] overflow-hidden w-full aspect-square"
                          >
                            <Image
                              src={imageUrl}
                              alt={item?.title || "Answer image"}
                              fill
                              className="object-cover"
                              unoptimized={true}
                              onError={(e) => {
                                console.error(
                                  "Image failed to load:",
                                  imageUrl
                                );
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </div>
                        );
                      }

                      return (
                        <div
                          key={stableKey}
                          className="bg-card   max-w-[240px] rounded-[8px] overflow-hidden   w-full  "
                        >
                          <Image
                            src={imageUrl}
                            alt={item?.title || "Answer image"}
                            width={240}
                            height={240}
                            className="object-cover w-full h-full"
                            onError={(e) => {
                              console.error("Image failed to load:", imageUrl);
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              }
              return null;
            })()}
          </div>
          {data?.optionsForAnswer?.length > 0 && (
            <div className="flex flex-col 2xl:gap-3 gap-2">
              <Typography variant="TSemibold18" className=" !font-acorn ">
                Options:
              </Typography>
              <div className="flex flex-col   gap3  ">
                {data?.optionsForAnswer?.map((option: any, _: any) => {
                  return (
                    <div className="flex items-center gap-2">
                      <Typography
                        variant="TSemibold18"
                        className="!font-arial "
                      >
                        {option?.key}:
                      </Typography>
                      <Typography variant="TRegular16" className="!font-arial ">
                        {option?.text}
                      </Typography>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div className="flex flex-col 2xl:gap-3 gap-2">
            <Typography variant="TSemibold18" className="     ">
              Correct Answer:
            </Typography>
            <Typography variant="TMedium18" className="!font-arial ">
              {data?.correctAnswer || ""}
            </Typography>
          </div>
          {(() => {
            // Filter valid images first
            const validImages = data?.mediaForAnswer?.filter((item: any) => {
              if (item?.type === "image" && item?.url) {
                return isValidImageUrl(item.url);
              }
              return false;
            });

            // Only render grid if there are valid images
            if (validImages && validImages.length > 0) {
              return (
                <div className="grid  mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                  {validImages.map((item: any, index: number) => {
                    const imageUrl = item.url.trim();
                    const isExternalUrl =
                      imageUrl.startsWith("http://") ||
                      imageUrl.startsWith("https://");

                    const stableKey =
                      item?._id || `${imageUrl}-${index}` || `media-${index}`;

                    // Use Image for all images
                    if (isExternalUrl) {
                      return (
                        <div
                          key={stableKey}
                          className="bg-card   max-w-[240px] rounded-[8px] overflow-hidden   w-full  "
                        >
                          <Image
                            src={imageUrl}
                            alt={item?.title || "Answer image"}
                            width={240}
                            height={240}
                            className="object-cover w-full h-full"
                            unoptimized={true}
                            onError={(e) => {
                              console.error("Image failed to load:", imageUrl);
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      );
                    }

                    return (
                      <div
                        key={stableKey}
                        className="bg-card   max-w-[240px] rounded-[8px] overflow-hidden   w-full  "
                      >
                        <Image
                          src={imageUrl}
                          alt={item?.title || "Answer image"}
                          width={240}
                          height={240}
                          className="object-cover w-full h-full"
                          onError={(e) => {
                            console.error("Image failed to load:", imageUrl);
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              );
            }
            return null;
          })()}
        </div>
        {data?.source && (
          <div className="flex flex-col 2xl:gap-3 gap-2">
            <Typography variant="TSemibold18" className=" !font-acorn ">
              Source:
            </Typography>
            <div className="flex flex-col gap-[5px]">
              {/* <Typography variant="TMedium16" className=" ">
                    Chamber:
                  </Typography> */}
              <Typography variant="TRegular16" className="!font-arial ">
                {data?.source}
              </Typography>
            </div>
          </div>
        )}
        {data?.explanation && (
          <div className="flex flex-col 2xl:gap-3 gap-2">
            <Typography variant="TSemibold18" className=" !font-acorn ">
              Explanation:
            </Typography>
            <div className="flex flex-col gap-[5px]">
              {/* <Typography variant="TMedium16" className=" ">
                    Chamber:
                  </Typography> */}
              <Typography variant="TRegular16" className="!font-arial ">
                {parse(normalizeQuillHtml(data?.explanation))}
              </Typography>
            </div>
          </div>
        )}
        {data?.references?.length > 0 && (
          <div className="flex flex-col 2xl:gap-3 gap-2">
            <Typography variant="TSemibold18" className=" !font-acorn ">
              References:
            </Typography>
            <div className="flex items-center gap-6 2xl:gap-10 flex-wrap">
              {data?.references?.map((reference: any, index: number) => {
                const isUrl = /^https?:\/\//i.test(reference?.trim() || "");
                return isUrl ? (
                  <a
                    key={index}
                    href={reference}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-reference hover:underline font-medium text-lg"
                  >
                    {reference}
                  </a>
                ) : (
                  <Typography
                    key={index}
                    variant="TMedium18"
                    className="!font-arial "
                  >
                    {reference}
                  </Typography>
                );
              })}
            </div>
          </div>
        )}
        {data?.urlLink?.length > 0 && (
          <div className="flex flex-col 2xl:gap-3 gap-2 pb-5">
            <Typography variant="TSemibold18" className=" !font-acorn ">
              URL Links:
            </Typography>
            <div className="flex flex-col items-left gap-2">
              {data?.urlLink?.map((url: any, index: number) => {
                return (
                  <Link
                    key={`urlLink-${index}`}
                    href={url}
                    className="!font-arial text-[#317DF4] "
                    target="_blank"
                  >
                    {url}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </ModelBox>
  );
};

export default TopicOfQuestionDetailModel;
