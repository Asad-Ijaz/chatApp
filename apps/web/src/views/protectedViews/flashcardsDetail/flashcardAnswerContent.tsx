import { MLPArrowTopIcon } from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import ImageWithModal from "@/components/shared/imageWithModal";
import parse from "html-react-parser";
import { isValidImageUrl, normalizeQuillHtml } from "@repo/ui/lib/helperFunction";
const FlipCardAnswerContent = ({
  currentCard,
  onFlip,
  userAnswer,
}: {
  currentCard: any;
  onFlip: (answerValue?: string) => void;
  userAnswer?: string;
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [currentCard]);

  return (
    <div className="relative max-w-ful w-full h-full flex flex-stretch items-stretch  ">
      <div className=" w-full      relative z-30 bg-card left-4    gap-10 justify-between  mx-auto flex flex-col   h-[670px] rounded-[24px] ">
        <div className="h-full  overflow-y-auto">
          <div className="     h-full sm:px-[30px] px-5 mx-auto 2xl:py-10 py-8  w-full   ">
            <div className="flex flex-col justify-start h-full gap-[30px]     ">
              <div
                className={`flex flex-col justify-between   gap-[30px] transition-all duration-300 ease-out 
                  ${
                    isAnimating
                      ? "opacity-0 transform translate-y-4 scale-95"
                      : "opacity-100 transform translate-y-0 scale-100"
                  }`}
              >
                {(userAnswer ||
                  currentCard?.userAnswer ||
                  currentCard?.question?.userAnswer) && (
                  <div className="flex flex-col 2xl:gap-5 gap-3">
                    <Typography variant="TSemibold18" className=" !font-acorn ">
                      Your Answer:
                    </Typography>
                    <Typography variant="TMedium18" className=" !font-arial">
                      {userAnswer ||
                        currentCard?.userAnswer ||
                        currentCard?.question?.userAnswer}
                    </Typography>
                  </div>
                )}
                <div className="w-full flex flex-col 2xl:gap-5 gap-3">
                  <Typography
                    variant="TSemibold18"
                    className=" !font-acorn w-full "
                  >
                    Answer:
                  </Typography>
                  <div className="w-full min-w-0 max-w-full overflow-hidden">
                    <Typography
                      variant="TMedium18"
                      as="div"
                      className="!font-arial w-full min-w-0 max-w-full"
                    >
                      <div className="ql-snow qlsnowEditor w-full min-w-0 max-w-full">
                        <div
                          className="ql-editor !p-0 w-full  max-h-[150px] overflow-auto  max-w-full min-w-0 break-words whitespace-normal overflow-wrap-anywhere overflow-x-hidden"
                          style={{
                            wordBreak: "break-word",
                            overflowWrap: "anywhere",
                            maxWidth: "100%",
                          }}
                        >
                          {parse(normalizeQuillHtml(currentCard.question?.correctAnswer || ""))}
                        </div>
                      </div>
                    </Typography>
                  </div>
                </div>
                {(() => {
                  // Filter valid images first
                  const validImages =
                    currentCard?.question?.mediaForAnswer?.filter(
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
                            item?._id ||
                            `${imageUrl}-${index}` ||
                            `media-${index}`;

                          return (
                            <div
                              key={stableKey}
                              className="max-w-[240px] rounded-[8px] overflow-hidden w-full"
                            >
                              <ImageWithModal
                                src={imageUrl}
                                alt={item?.title || "Answer image"}
                                width={240}
                                height={140}
                                className="object-cover w-full h-full"
                                isExternalUrl={isExternalUrl}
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
              {currentCard?.question?.explanation && (
                <div className="flex flex-col 2xl:gap-5 gap-3">
                  <Typography variant="TSemibold18" className=" !font-acorn ">
                    Explanation:
                  </Typography>
                  <div className="flex flex-col gap-[5px]">
                    <Typography variant="TRegular16" className="!font-arial ">
                      {currentCard?.question?.explanation}
                    </Typography>
                  </div>
                </div>
              )}
              {currentCard?.question?.references?.length > 0 && (
                <div className="flex flex-col 2xl:gap-5 gap-3">
                  <Typography variant="TSemibold18" className=" !font-acorn ">
                    References:
                  </Typography>
                  <div className="flex flex-col items-start gap-2 2xl:gap-3 w-full">
                    {currentCard?.question?.references?.map(
                      (reference: any, index: number) => {
                        const trimmedRef = reference?.trim() || "";
                        const isUrl = /^https?:\/\//i.test(trimmedRef);
                        return isUrl ? (
                          <a
                            key={index}
                            href={trimmedRef}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-reference hover:underline font-medium text-lg break-words break-all max-w-full"
                          >
                            {trimmedRef}
                          </a>
                        ) : (
                          <Typography
                            key={index}
                            variant="TMedium18"
                            className="!font-arial break-words break-all max-w-full"
                          >
                            {trimmedRef}
                          </Typography>
                        );
                      }
                    )}
                  </div>
                </div>
              )}
              {currentCard?.question?.ytLink?.length > 0 && (
                <div className="flex flex-col 2xl:gap-5 gap-3 pb-5">
                  <Typography variant="TSemibold18" className=" !font-acorn ">
                    YouTube Links:
                  </Typography>
                  <div className="flex flex-col items-left gap-2">
                    {currentCard?.question?.ytLink?.map(
                      (reference: any, _: any) => {
                        return (
                          <Link
                            href={reference}
                            className="!font-arial text-[#317DF4] "
                            target="_blank"
                          >
                            {reference}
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
        {/* apply end div empty for design  */}
        <div className="flex-end 2xl:h-[32px] h-[10px] w-full  "></div>
        <div
          onClick={() => onFlip()}
          className="self-end cursor-pointer absolute bottom-0 left-0 flex-end 2xl:h-[52px] h-[45px] gap-[10px] rounded-b-[24px] bg-[#B7CBEA] w-full flex items-center justify-center "
        >
          <Typography variant="TMedium16" className="">
            Click to flip back
          </Typography>
          <Button
            variant="outline"
            size="icon"
            className=" border-dashed rotate-180  !min-w-0 !w-5 !h-5     "
            // onClick={onFlip}
          >
            <MLPArrowTopIcon className="!size-[10px] " color="#000" />
          </Button>
        </div>
      </div>
      <div className="w-full  h-full bg-[#EEE7DA80] absolute flex items-end top-0 left-0 z-20 rounded-[24px]">
        <div className="2xl:h-[52px] h-[45px] rounded-b-[24px] bg-primary w-full "></div>
      </div>
      <div className="w-full  h-full bg-[#EEE7DA4D] absolute top-0 flex items-end -left-4 z-10 rounded-[24px]">
        <div className="2xl:h-[52px] h-[45px] rounded-b-[24px] bg-[#C5D786] w-full "></div>
      </div>
    </div>
  );
};

export default FlipCardAnswerContent;
