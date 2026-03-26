"use client";

import React from "react";
import { Typography } from "@/components/shared/typography";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import parse from "html-react-parser";
import ImageWithModal from "@/components/shared/imageWithModal";
import {
  isValidImageUrl,
  normalizeQuillHtml,
} from "@repo/ui/lib/helperFunction";

const FlashcardPreview = ({ questions }: { questions: any[] }) => {
  return (
    <div className="max-w-[calc(100vw-600px)] mx-auto min-w-full w-full">
      <Table containerClass="!min-w-full  " innerContainerClass="">
        <TableHeader className="sticky top-0 z-20 bg-black hidden sm:table-header-group">
          <TableRow>
            <TableHead className="bg-black hover:!bg-black !text-white w-[60px]">
              No.
            </TableHead>
            <TableHead className="bg-black hover:!bg-black !text-white max-w-[250px]">
              Question
            </TableHead>
            <TableHead className="bg-black hover:!bg-black !text-white">
              Answer
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!questions || questions.length === 0 ? (
            <TableRow key="no-questions">
              <TableCell rowSpan={2} colSpan={3} className="text-center">
                <Typography className="text-gray-500">
                  No question found
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            questions.map((item: any, index: number) => {
              const questionText =
                item?.question?.questionText ||
                item?.questionId?.questionText ||
                "";
              const answerText =
                item?.question?.correctAnswer ||
                item?.questionId?.correctAnswer ||
                "";
              const explanation =
                item?.question?.explanation ||
                item?.questionId?.explanation ||
                "";

              const uniqueId =
                item?.question?.uniqueId || item?.questionId?.uniqueId || "";

              const references =
                item?.question?.references ||
                item?.questionId?.references ||
                [];

              const ytLinks =
                item?.question?.ytLink || item?.questionId?.ytLink || [];

              const questionImages =
                item?.question?.mediaForQuestion?.filter((media: any) => {
                  if (media?.type === "image" && media?.url) {
                    return isValidImageUrl(media.url);
                  }
                  return false;
                }) || [];

              const answerImages =
                item?.question?.mediaForAnswer?.filter((media: any) => {
                  if (media?.type === "image" && media?.url) {
                    return isValidImageUrl(media.url);
                  }
                  return false;
                }) || [];

              return (
                <TableRow
                  key={item?._id || item?.id || index}
                  className="[&_td:last-child]:before:shadow-none [&_th:last-child]:before:shadow-none"
                >
                  <TableCell mobileTextAlign="left" className="align-top">
                    <Typography variant="TSemibold16" className="text-black">
                      {index + 1}
                    </Typography>
                  </TableCell>
                  <TableCell
                    mobileTextAlign="left"
                    className="min-w-0 align-top max-w-[350px]"
                  >
                    <div className="flex flex-col min-w-0 w-full gap-2">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden !text-left"
                      >
                        Question :
                      </Typography>
                      <div className="ql-snow qlsnowEditor w-full max-w-full overflow-hidden min-w-0">
                        <div
                          className="ql-editor !p-0 w-full max-w-full break-words whitespace-normal overflow-hidden"
                          title={questionText}
                        >
                          {parse(normalizeQuillHtml(questionText || ""))}
                        </div>
                      </div>
                      {questionImages.length > 0 && (
                        <div className="flex flex-col gap-2">
                          <div className="grid mt-[4px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                            {questionImages.map(
                              (media: any, mediaIndex: number) => {
                                const imageUrl = media.url.trim();
                                const isExternalUrl =
                                  imageUrl.startsWith("http://") ||
                                  imageUrl.startsWith("https://");
                                const stableKey =
                                  media?._id ||
                                  `${imageUrl}-${mediaIndex}` ||
                                  `media-q-${mediaIndex}`;

                                return (
                                  <div
                                    key={stableKey}
                                    className="max-w-[240px] rounded-[8px] overflow-hidden w-full"
                                  >
                                    <ImageWithModal
                                      src={imageUrl}
                                      alt={media?.title || "Question image"}
                                      width={240}
                                      height={140}
                                      className="object-cover w-full h-full"
                                      isExternalUrl={isExternalUrl}
                                      onError={(e) => {
                                        console.error(
                                          "Image failed to load:",
                                          imageUrl,
                                        );
                                        e.currentTarget.style.display = "none";
                                      }}
                                    />
                                  </div>
                                );
                              },
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell
                    mobileTextAlign="left"
                    className="min-w-0 align-top max-w-[350px]"
                  >
                    <div className="flex flex-col min-w-0 w-full gap-3">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden !text-left"
                      >
                        Answer :
                      </Typography>
                      <div className="ql-snow qlsnowEditor w-full max-w-full overflow-hidden min-w-0">
                        <div
                          className="ql-editor !p-0 w-full max-w-full break-words whitespace-normal overflow-hidden"
                          title={answerText}
                        >
                          {parse(normalizeQuillHtml(answerText || "-"))}
                        </div>
                      </div>

                      {explanation && (
                        <div className="flex flex-col gap-1">
                          <Typography
                            variant="TSemibold16"
                            className="!font-acorn text-black"
                          >
                            Explanation:
                          </Typography>
                          <Typography
                            variant="TRegular16"
                            className="!font-arial text-[#3E3E3E] break-words whitespace-normal"
                          >
                            {explanation}
                          </Typography>
                        </div>
                      )}

                      {answerImages.length > 0 && (
                        <div className="flex flex-col gap-2">
                        
                          <div className="grid mt-[4px] 2xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                            {answerImages.map(
                              (media: any, mediaIndex: number) => {
                                const imageUrl = media.url.trim();
                                const isExternalUrl =
                                  imageUrl.startsWith("http://") ||
                                  imageUrl.startsWith("https://");
                                const stableKey =
                                  media?._id ||
                                  `${imageUrl}-${mediaIndex}` ||
                                  `media-a-${mediaIndex}`;

                                return (
                                  <div
                                    key={stableKey}
                                    className="max-w-[240px] rounded-[8px] overflow-hidden w-full"
                                  >
                                    <ImageWithModal
                                      src={imageUrl}
                                      alt={media?.title || "Answer image"}
                                      width={240}
                                      height={140}
                                      className="object-cover w-full h-full"
                                      isExternalUrl={isExternalUrl}
                                      onError={(e) => {
                                        console.error(
                                          "Image failed to load:",
                                          imageUrl,
                                        );
                                        e.currentTarget.style.display = "none";
                                      }}
                                    />
                                  </div>
                                );
                              },
                            )}
                          </div>
                        </div>
                      )}

                      {Array.isArray(references) && references.length > 0 && (
                        <div className="flex flex-col gap-1 pt-1">
                          <Typography
                            variant="TSemibold16"
                            className="!font-acorn text-black"
                          >
                            References:
                          </Typography>
                          <div className="flex flex-col items-start gap-1">
                            {references.map((ref: any, refIndex: number) => {
                              const trimmedRef = (ref || "").trim();
                              const isUrl = /^https?:\/\//i.test(trimmedRef);
                              return (
                                <Typography
                                  key={refIndex}
                                  variant="TRegular16"
                                  className="!font-arial text-[#317DF4] break-words whitespace-normal"
                                >
                                  {trimmedRef}
                                </Typography>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {Array.isArray(ytLinks) && ytLinks.length > 0 && (
                        <div className="flex flex-col gap-1 pt-1">
                          <Typography
                            variant="TSemibold16"
                            className="!font-acorn text-black"
                          >
                            YouTube Links:
                          </Typography>
                          <div className="flex flex-col items-start gap-1">
                            {ytLinks.map((link: string, linkIndex: number) => (
                              <Typography
                                key={linkIndex}
                                variant="TRegular16"
                                className="!font-arial text-[#317DF4] break-words whitespace-normal"
                              >
                                {link}
                              </Typography>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default FlashcardPreview;
