"use client";
import {
  MLPCheckIcon,
  MLPCloseIcon,
  MLPFlagIcon,
} from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import {
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableHeader,
  TableCell,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { useMemo, useState, useEffect, useRef } from "react";
import { TableSkelton } from "@repo/ui/components/shared/tableSkeleton";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import parse from "html-react-parser";
import { normalizeQuillHtml } from "@/lib/helperFunction";

interface TumourResultQuestionsTabProps {
  questions: any[];
  isLoading?: boolean;
}

const TumourResultQuestionsTab: React.FC<TumourResultQuestionsTabProps> = ({
  questions,
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState<string>("1");
  const [isTabChanging, setIsTabChanging] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (isTabChanging) {
      const timer = setTimeout(() => {
        setIsTabChanging(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isTabChanging]);

  const handleTabChange = (newValue: string) => {
    setIsTabChanging(true);
    setActiveTab(newValue);
  };

  const attemptedQuestions = useMemo(() => {
    return questions?.filter((q) => q.isAttempted === true) || [];
  }, [questions]);

  const flaggedQuestions = useMemo(() => {
    return questions?.filter((q) => q.isFlagged === true) || [];
  }, [questions]);

  const QuestionsTable = ({
    data,
    isFlag,
  }: {
    data: any[];
    isFlag?: boolean;
  }) => {
    return (
      <>
        <div className="max-w-[calc(100vw-600px)] min-w-full w-full">
          <Table
            key={`table-${activeTab}-${isTabChanging ? "changing" : "stable"}`}
            containerClass="!min-w-full"
            innerContainerClass="max-h-[600px]"
          >
            <TableHeader className="sticky top-0 z-20 bg-black hidden sm:table-header-group">
              <TableRow className="">
                <TableHead className="bg-black hover:!bg-black !text-white">
                  Question
                </TableHead>
                {!isFlag && (
                  <TableHead className="bg-black hover:!bg-black !text-white">
                    User Answer
                  </TableHead>
                )}
                <TableHead className="bg-black hover:!bg-black !text-white">
                  Correct Answer
                </TableHead>
                <TableHead
                  isSticky
                  className="text-center bg-black hover:!bg-black !text-white sticky top-0 right-0 z-30"
                >
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <>
                  <div className="hidden sm:contents">
                    <TableSkelton
                      rowsNumber={5}
                      columnNumber={!isFlag ? 4 : 3}
                    />
                  </div>
                  <div className="flex flex-col gap-4 sm:hidden">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-[14px] border bg-white border-borderStroke flex flex-col gap-2"
                      >
                        <Skeleton className="w-full h-4" />
                        {!isFlag && <Skeleton className="w-full h-4" />}
                        <Skeleton className="w-full h-4" />
                        <div className="flex w-full justify-between items-center gap-2">
                          <Skeleton className="w-flex-1 h-4" />
                          <Skeleton className="w-8 h-8 rounded-full mx-auto" />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : data?.length === 0 ? (
                <TableRow key="no-questions">
                  <TableCell rowSpan={4} colSpan={4} className="text-center">
                    <Typography className="text-gray-500">
                      No question found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data?.map((question: any, index: number) => {
                  const questionText =
                    question?.question?.questionText ||
                    question?.questionId?.questionText ||
                    "";
                  const userAnswerKey = question?.userAnswer || "";
                  const correctAnswerKey =
                    question?.question?.correctAnswer ||
                    question?.questionId?.correctAnswer ||
                    "";
                  const options =
                    question?.question?.optionsForAnswer ||
                    question?.questionId?.optionsForAnswer ||
                    [];
                  const userAnswerOption = options.find(
                    (opt: any) => opt.key === userAnswerKey
                  );
                  const correctAnswerOption = options.find(
                    (opt: any) => opt.key === correctAnswerKey
                  );

                  return (
                    <TableRow key={index}>
                      <TableCell className="" mobileTextAlign="left">
                        <div className="flex flex-col">
                          <Typography
                            variant="TSemibold16"
                            className="text-black mr-auto flex sm:hidden !text-left"
                          >
                            Question :
                          </Typography>
                          <div className="ql-snow qlsnowEditor">
                            <div
                              className="ql-editor !p-0 sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal overflow-hidden line-clamp-2"
                              title={questionText}
                            >
                              {parse(normalizeQuillHtml(questionText || ""))}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      {!isFlag && (
                        <TableCell mobileTextAlign="left">
                          <div className="flex flex-col">
                            <Typography
                              variant="TSemibold16"
                              className="text-black mr-auto flex sm:hidden !text-left"
                            >
                              User Answer :
                            </Typography>
                            <div
                              title={userAnswerOption?.text}
                              className="w-full sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal flex items-start gap-2"
                            >
                              <Typography
                                variant="TSemibold16"
                                className="text-black flex items-center shrink-0"
                              >
                                {`${userAnswerKey} :`}
                              </Typography>
                              <div className="flex-1 line-clamp-2">
                                {userAnswerOption?.text || "-"}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                      )}
                      <TableCell className="" mobileTextAlign="left">
                        <div className="flex flex-col">
                          <Typography
                            variant="TSemibold16"
                            className="text-black mr-auto flex sm:hidden !text-left"
                          >
                            Correct Answer :
                          </Typography>
                          <div
                            title={correctAnswerOption?.text}
                            className="w-full sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal flex items-start gap-2"
                          >
                            <Typography
                              variant="TSemibold16"
                              className="text-black flex items-center shrink-0"
                            >
                              {`${correctAnswerKey} :`}
                            </Typography>
                            <div className="flex-1 line-clamp-2">
                              {correctAnswerOption?.text || "-"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell isSticky className="text-center align-middle">
                        <Typography
                          variant="TSemibold16"
                          className="text-black mr-auto flex sm:hidden !text-left"
                        >
                          Status :
                        </Typography>
                        {isFlag ? (
                          <div className="flex justify-center items-center">
                            <div className="w-[32px] h-[32px] rounded-full flex items-center justify-center bg-loss">
                              <MLPFlagIcon color="#000" />
                            </div>
                          </div>
                        ) : question?.isCorrect !== undefined ? (
                          <div className="flex justify-center items-center">
                            <div
                              className={`w-[32px] h-[32px] rounded-full flex items-center justify-center ${
                                question?.isCorrect
                                  ? "bg-accent3"
                                  : "bg-red-400"
                              }`}
                            >
                              {question?.isCorrect ? (
                                <MLPCheckIcon color="#000" />
                              ) : (
                                <MLPCloseIcon color="#000" />
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-center items-center">
                            <div className="w-[32px] h-[32px] rounded-full flex items-center justify-center bg-loss">
                              {question?.isFlagged && (
                                <MLPFlagIcon color="#000" />
                              )}
                            </div>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </>
    );
  };

  const tabs = [
    { title: "Attempted Questions", value: "1" },
    { title: "Flagged Questions", value: "2" },
  ];

  const renderActive = () => {
    switch (activeTab) {
      case "1":
        return <QuestionsTable data={attemptedQuestions} />;
      case "2":
        return <QuestionsTable data={flaggedQuestions} isFlag={true} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex w-full flex-col gap-4 mt-5 rounded-[12px] min-w-0">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex flex-col gap-3 2xl:p-5 p-3"
      >
        <TabsList className="justify-start bg-background w-full !py-7">
          <div
            ref={tabsContainerRef}
            className="custom-scroll flex w-full ml-0 gap-[10px] flex-row overflow-x-auto rounded-[30px] p-[5px]"
          >
            {tabs?.map((ls: any, index: number) => {
              return (
                <TabsTrigger
                  ref={(el) => {
                    if (el) {
                      tabRefs.current[ls?.value] = el;
                    }
                  }}
                  className={`!text-base px-7 !py-5 !font-ttCommons cursor-pointer border rounded-[16px] w-full h-[30px] ${
                    activeTab === ls?.value
                      ? "!bg-black text-white !font-medium border-black"
                      : "!text-black border-black border-dashed"
                  }`}
                  key={index}
                  value={ls?.value}
                >
                  {ls?.title}
                </TabsTrigger>
              );
            })}
          </div>
        </TabsList>
      </Tabs>
      <div className="pb-5 w-full bg-card rounded-b-[20px] min-w-0 overflow-x-auto max-w-full">
        {renderActive()}
      </div>
    </div>
  );
};

export default TumourResultQuestionsTab;
