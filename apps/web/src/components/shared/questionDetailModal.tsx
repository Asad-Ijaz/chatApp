"use client";
import ModelBox from "@/components/shared/modelBox";
import { Typography } from "@/components/shared/typography";
import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPFlagIcon,
} from "@/components/shared/icons";
import parse from "html-react-parser";
import React from "react";
import Image from "next/image";
import { isValidImageUrl } from "@repo/ui/lib/helperFunction";

const QuestionDetailModal = ({
  isOpen,
  onClose,
  data,
}: {
  isOpen?: boolean;
  onClose: () => void;
  data?: any;
}) => {
  return (
    <ModelBox open={isOpen || false} onClose={onClose} title="Question Details">
      <div className="flex flex-col justify-end gap-[30px]">
        <div className="flex flex-col mt-3 gap-[16px] transition-all duration-300 ease-out">
          <div className="flex flex-col 2xl:gap-3 gap-2">
            <div className="flex sm:flex-row flex-col justify-between sm:items-center gap-[6px]">
              <Typography
                variant="TSemibold14"
                className="!font-arial text-darkGrey"
              >
                {`${data?.uniqueId || ""}`}
              </Typography>
              {(data?.isCorrect !== undefined || data?.isFlagged) && (
                <div className="flex items-center gap-2">
                  {data?.isFlagged ? (
                    <div className="px-3 py-1 rounded-full flex items-center justify-center gap-1 bg-loss">
                      <MLPFlagIcon color="#000" className="w-4 h-4" />
                      <Typography
                        variant="TSemibold14"
                        className="text-black !font-arial"
                      >
                        Flagged
                      </Typography>
                    </div>
                  ) : data?.isCorrect !== undefined ? (
                    <div
                      className={`px-3 py-1 rounded-full flex items-center justify-center gap-1 ${data?.isCorrect ? "bg-accent3" : "bg-red-400"
                        }`}
                    >
                      {data?.isCorrect ? (
                        <>
                          <MLPCheckIcon color="#000" className="w-4 h-4" />
                          <Typography
                            variant="TSemibold14"
                            className="text-black !font-arial"
                          >
                            Correct
                          </Typography>
                        </>
                      ) : (
                        <>
                          <MLPCloseIcon color="#000" className="w-4 h-4" />
                          <Typography
                            variant="TSemibold14"
                            className="text-black !font-arial"
                          >
                            Incorrect
                          </Typography>
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
            <Typography variant="TSemibold18" className="">
              Question:
            </Typography>
            <Typography variant="TMedium18" as="div" className="!font-arial">
              <div className="ql-snow qlsnowEditor w-full">
                <div className="ql-editor !p-0 break-words whitespace-normal overflow-wrap-anywhere max-w-full overflow-hidden">
                  {parse(data?.questionText || "")}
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
                  <div className="grid mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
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
                            className="bg-card border-2 border-primary max-w-[240px] rounded-[8px] overflow-hidden w-full"
                          >
                            <Image
                              src={imageUrl}
                              alt={item?.title || "Question image"}
                              width={240}
                              height={140}
                              className="object-cover w-full h-full"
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
                          className="bg-card border-2 border-primary max-w-[240px] rounded-[8px] overflow-hidden w-full"
                        >
                          <Image
                            src={imageUrl}
                            alt={item?.title || "Question image"}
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

          {data?.userAnswer && (
            <div className="flex flex-col 2xl:gap-3 gap-2">
              <Typography variant="TSemibold18" className="">
                Your Answer:
              </Typography>
              <Typography variant="TMedium18" as="div" className="!font-arial">
                <div className="flex items-start gap-2">
                  <Typography
                    variant="TSemibold16"
                    className="text-black flex items-center shrink-0"
                  >
                    {`${data?.userAnswer?.key || ""} :`}
                  </Typography>
                  <div className="flex-1">{data?.userAnswer?.value || ""}</div>
                </div>
              </Typography>
            </div>
          )}

          {data?.correctAnswer && (
            <div className="flex flex-col 2xl:gap-3 gap-2">
              <Typography variant="TSemibold18" className="">
                Correct Answer:
              </Typography>
              <Typography variant="TMedium18" as="div" className="!font-arial">
                <div className="flex items-start gap-2">
                  <Typography
                    variant="TSemibold16"
                    className="text-black flex items-center shrink-0"
                  >
                    {`${data?.correctAnswer?.key || ""} :`}
                  </Typography>
                  <div className="flex-1">
                    {data?.correctAnswer?.value || ""}
                  </div>
                </div>
              </Typography>
              {(() => {
                // Filter valid images first
                const validImages = data?.mediaForAnswer?.filter(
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
                    <div className="grid mt-[10px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                      {validImages.map((item: any, index: number) => {
                        const imageUrl = item.url.trim();
                        const isExternalUrl =
                          imageUrl.startsWith("http://") ||
                          imageUrl.startsWith("https://");

                        const stableKey =
                          item?._id ||
                          `${imageUrl}-${index}` ||
                          `media-${index}`;

                        // Use Image for all images
                        if (isExternalUrl) {
                          return (
                            <div
                              key={stableKey}
                              className="bg-card border-2 border-primary max-w-[240px] rounded-[8px] overflow-hidden w-full"
                            >
                              <Image
                                src={imageUrl}
                                alt={item?.title || "Answer image"}
                                width={240}
                                height={140}
                                className="object-cover w-full h-full"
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
                            className="bg-card border-2 border-primary max-w-[240px] rounded-[8px] overflow-hidden w-full"
                          >
                            <Image
                              src={imageUrl}
                              alt={item?.title || "Answer image"}
                              width={240}
                              height={240}
                              className="object-cover w-full h-full"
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
                      })}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          )}
          {data?.explanation && (
            <div className="flex flex-col  gap-2">
              <Typography variant="TSemibold18">Explanation:</Typography>
              <Typography variant="TMedium16" as="div" className="!font-arial text-black">
                {parse(data.explanation)}
              </Typography>
            </div>
          )}
        </div>
      </div>
    </ModelBox>
  );
};

export default QuestionDetailModal;
