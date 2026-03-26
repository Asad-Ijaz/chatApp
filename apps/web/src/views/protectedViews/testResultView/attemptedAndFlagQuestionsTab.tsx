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
import React, { useEffect, useRef, useState } from "react";
import { TableSkelton } from "@repo/ui/components/shared/tableSkeleton";
import { TablePagination } from "@/components/shared/tablePagination";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { getPlainTextFromHtml } from "@repo/ui/lib/helperFunction";
import QuestionDetailModal from "../../../components/shared/questionDetailModal";
// import QuestionDetailModal from "./questionDetailModal";
const AttemptedAndFlagQuestionsTab = ({
  data,
  isLoading,
  value,
  onChange,
  sessionTitle,
}: {
  data?: any;
  isLoading?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  sessionTitle?: string;
}) => {
  const tabs: { title: string; value: string }[] = [
    {
      title: "Attempted Questions",
      value: "1",
    },
    { title: "Flagged Questions", value: "2" },
  ];

  const [activeTab, setActiveTab] = React.useState<string>(
    value || tabs[0]?.value || "1"
  );
  const [isTabChanging, setIsTabChanging] = React.useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Sync with value prop if provided
  useEffect(() => {
    if (value !== undefined && value !== activeTab) {
      setActiveTab(value);
    }
  }, [value, activeTab]);

  // Scroll active tab into view
  useEffect(() => {
    if (tabRefs.current?.[activeTab]) {
      tabRefs.current?.[activeTab]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeTab]);

  // Reset tab changing state after a brief delay to prevent header flash on mobile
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
    onChange?.(newValue); // Send tab value to parent when changed
  };

  const AttemptedAndFlagQuestionsComponent = ({
    data,
    sessionTitle,
    totalPages,
    isLoading: isTableLoading,
    isFlag,
    isTabChanging: isChanging,
  }: {
    data: any;
    sessionTitle?: string;
    totalPages?: number;
    isLoading?: boolean;
    isFlag?: boolean;
    isTabChanging?: boolean;
  }) => {
    return (
      <>
        <div className="max-w-[calc(100vw-300px)] min-w-full w-full">
          <Table
            key={`table-${activeTab}-${isChanging ? "changing" : "stable"}`}
            containerClass="!min-w-full  "
            innerContainerClass="max-h-[600px]"
          >
            <TableHeader className="sticky top-0 z-20 bg-black hidden sm:table-header-group">
              <TableRow className="">
                <TableHead className="bg-black hover:!bg-black !text-white">
                  Questions
                </TableHead>
                {!isFlag && (
                  <TableHead className="bg-black hover:!bg-black !text-white">
                    User Answers
                  </TableHead>
                )}
                <TableHead className="bg-black hover:!bg-black !text-white">
                  Correct Answers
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
              {isTableLoading ? (
                <>
                  {/* Desktop skeleton */}
                  <div className="hidden sm:contents">
                    <TableSkelton
                      rowsNumber={5}
                      columnNumber={!isFlag ? 4 : 3}
                    />
                  </div>
                  {/* Mobile skeleton */}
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
                          {" "}
                          <Skeleton className="w-flex-1 h-4" />{" "}
                          <Skeleton className="w-8 h-8 rounded-full mx-auto" />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : data?.length === 0 ? (
                <TableRow key="no-topics">
                  <TableCell rowSpan={4} colSpan={4} className="text-center">
                    <Typography className="text-gray-500">
                      No question found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data?.map((question: any, index: number) => (
                  <TableRow
                    key={index}
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => {
                      setSelectedQuestion(question);
                      setIsModalOpen(true);
                    }}
                  >
                    <TableCell className="" mobileTextAlign="left">
                      <div className="flex flex-col min-w-0 w-full">
                        <Typography
                          variant="TSemibold16"
                          className="text-black mr-auto flex sm:hidden  !text-left  "
                        >
                          Question :
                        </Typography>
                        <div className="ql-snow qlsnowEditor w-full max-w-full overflow-hidden min-w-0">
                          <div
                            className="ql-editor !p-0 w-full max-w-full sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal overflow-wrap-anywhere line-clamp-2"
                            title={getPlainTextFromHtml(
                              question?.questionText || ""
                            )}
                          >
                            {getPlainTextFromHtml(question?.questionText || "")}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {!isFlag && (
                      <TableCell mobileTextAlign="left">
                        <div className="flex flex-col">
                          <Typography
                            variant="TSemibold16"
                            className="text-black mr-auto flex sm:hidden  !text-left  "
                          >
                            User Answer :
                          </Typography>
                          <div
                            title={question?.userAnswer?.value}
                            className="w-full sm:min-w-[250px]  sm:max-w-[300px] break-words whitespace-normal flex items-start gap-2"
                          >
                            <Typography
                              variant="TSemibold16"
                              className="text-black flex items-center shrink-0"
                            >
                              {`${question?.userAnswer?.key}  :`}
                            </Typography>
                            <div className="flex-1 line-clamp-2">
                              {question?.userAnswer?.value}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                    )}
                    <TableCell className=" " mobileTextAlign="left">
                      <div className="flex flex-col">
                        <Typography
                          variant="TSemibold16"
                          className="text-black mr-auto flex sm:hidden  !text-left  "
                        >
                          Correct Answer :
                        </Typography>
                        <div
                          title={question?.correctAnswer?.value}
                          className="w-full sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal flex items-start gap-2"
                        >
                          <Typography
                            variant="TSemibold16"
                            className="text-black flex items-center shrink-0"
                          >
                            {`${question?.correctAnswer?.key}  :`}
                          </Typography>
                          <div className="flex-1 line-clamp-2">
                            {question?.correctAnswer?.value}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell
                      isSticky
                      className="text-center align-middle "
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Status :
                      </Typography>
                      {isFlag ? (
                        <div className="flex justify-center items-center  ">
                          <div className="w-[32px] h-[32px] rounded-full flex items-center justify-center bg-loss">
                            <MLPFlagIcon color="#000" />
                          </div>
                        </div>
                      ) : question?.isCorrect !== undefined ? (
                        <div className="flex justify-center items-center ">
                          <div
                            className={`w-[32px] h-[32px] rounded-full flex items-center justify-center ${question?.isCorrect ? "bg-accent3" : "bg-red-400"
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
                        <div className="flex justify-center items-center  ">
                          <div className="w-[32px] h-[32px] rounded-full flex items-center justify-center bg-loss">
                            {question?.isFlagged && (
                              <MLPFlagIcon color="#000" />
                            )}
                          </div>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {/* Pagination */}
        {!isTableLoading && (
          <div className="flex sm:justify-end justify-center 2xl:px-[50px] px-[30px]">
            <TablePagination
              totalPages={totalPages || 0}
              paginationItemClass=""
            />
          </div>
        )}
      </>
    );
  };
  const renderActive = () => {
    switch (activeTab) {
      case "1":
        return (
          <AttemptedAndFlagQuestionsComponent
            data={data?.attemptedQuestions}
            sessionTitle={sessionTitle}
            totalPages={data?.pagination?.attemptedQuestions?.totalPages}
            isLoading={isLoading}
            isTabChanging={isTabChanging}
          />
        );
      case "2":
        return (
          <AttemptedAndFlagQuestionsComponent
            data={data?.flaggedQuestions}
            sessionTitle={sessionTitle}
            totalPages={data?.pagination?.flaggedQuestions?.totalPages}
            isLoading={isLoading}
            isFlag={true}
            isTabChanging={isTabChanging}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex w-full flex-col gap-4 mt-5     rounded-[12px]   ">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="  flex flex-col gap-3 2xl:p-5 p-3    "
      >
        <TabsList className="   justify-start bg-background w-full !py-7 ">
          <div
            ref={tabsContainerRef}
            className="  custom-scroll flex   w-full ml-0 gap-[10px]  flex-row overflow-x-auto    rounded-[30px] p-[5px]"
          >
            {tabs?.map((ls: any, index: number) => {
              return (
                <TabsTrigger
                  ref={(el) => {
                    if (el) {
                      tabRefs.current[ls?.value] = el;
                    }
                  }}
                  className={` !text-base px-7  !py-5    !font-ttCommons cursor-pointer border rounded-[16px] w-full h-[30px] ${activeTab === ls?.value ? "!bg-black text-white  !font-medium border-black  " : " !text-black border-black border-dashed"}   `}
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

      <div className=" pb-5 w-full bg-card rounded-b-[20px] ">
        {renderActive()}
      </div>
      {isModalOpen && (
        <QuestionDetailModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedQuestion(null);
          }}
          data={
            activeTab === "2" && selectedQuestion
              ? { ...selectedQuestion, isFlagged: true }
              : selectedQuestion
          }
        />
      )}
    </div>
  );
};

export default AttemptedAndFlagQuestionsTab;
