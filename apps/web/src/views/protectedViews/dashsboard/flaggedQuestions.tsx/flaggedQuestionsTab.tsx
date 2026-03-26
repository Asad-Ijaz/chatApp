import { MLPFlagIcon } from "@/components/shared/icons";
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
import QuestionDetailModal from "./questionDetailModal";
import parse from "html-react-parser";
const FlaggedQuestionsTab = ({
  data,
  isLoading,
  value,
  onChange,
}: {
  data?: any;
  isLoading?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}) => {
  console.log(data, "flaggedQuestionsData in tab component");
  const tabs: { title: string; value: string }[] = [
    { title: "Tumour Flagged Questions", value: "2" },
  ];

  const [activeTab, setActiveTab] = React.useState<string>(
    value || tabs[0]?.value || "2"
  );
  const [isTabChanging, setIsTabChanging] = React.useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const FlaggedQuestionsComponent = ({
    data,
    totalPages,
    isLoading: isTableLoading,
    isTabChanging: isChanging,
    onRowClick,
  }: {
    data: any;
    totalPages?: number;
    isLoading?: boolean;
    isTabChanging?: boolean;
    onRowClick?: (questionId: any) => void;
  }) => {
    return (
      <>
        <div className="max-w-[calc(100vw-300px)] min-w-full w-full pb-5">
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
              {isTableLoading ? (
                <>
                  {/* Desktop skeleton */}
                  <div className="hidden sm:contents">
                    <TableSkelton rowsNumber={5} columnNumber={3} />
                  </div>
                  {/* Mobile skeleton */}
                  <div className="flex flex-col gap-4 sm:hidden">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-[14px] border bg-white border-borderStroke flex flex-col gap-2"
                      >
                        <Skeleton className="w-full h-4" />
                        <Skeleton className="w-full h-4" />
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
              ) : !data || (Array.isArray(data) && data?.length === 0) ? (
                <TableRow key="no-topics">
                  <TableCell rowSpan={4} colSpan={4} className="text-center">
                    <Typography className="text-gray-500">
                      No flagged questions found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                (Array.isArray(data) ? data : [])?.map(
                  (question: any, index: number) => {
                    const correctAnswerKey =
                      question?.questionId?.correctAnswer || "";
                    const options =
                      question?.questionId?.optionsForAnswer || [];
                    const correctAnswerOption = options.find(
                      (opt: any) => opt.key === correctAnswerKey
                    );
                    const correctAnswerDisplay = correctAnswerOption
                      ? `${correctAnswerKey} : ${correctAnswerOption.text}`
                      : correctAnswerKey || "-";

                    return (
                      <TableRow
                        key={index}
                        className=" cursor-pointer hover:bg-gray-50"
                        onClick={() => {
                          onRowClick?.(question);
                        }}
                      >
                        <TableCell className="" mobileTextAlign="left">
                          <div className="flex flex-col gap-1">
                            <Typography
                              variant="TSemibold16"
                              className="text-black mr-auto flex sm:hidden  !text-left  "
                            >
                              Question :
                            </Typography>
                            <div className="ql-snow qlsnowEditor">
                              <div
                                className="ql-editor !p-0 sm:min-w-[250px] sm:max-w-[300px] line-clamp-2"
                                title={question?.questionId?.questionText}
                              >
                                {parse(
                                  question?.questionId?.questionText || ""
                                )}
                              </div>
                            </div>
                            {question?.topic?.name && (
                              <Typography
                                variant="TRegular14"
                                className="text-darkGrey"
                              >
                                Topic: {question?.questionId?.topic?.name}
                              </Typography>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="" mobileTextAlign="left">
                          <div className="flex flex-col">
                            <Typography
                              variant="TSemibold16"
                              className="text-black mr-auto flex sm:hidden  !text-left  "
                            >
                              Correct Answer :
                            </Typography>
                            <div className="sm:min-w-[200px] sm:max-w-[250px] break-words whitespace-normal line-clamp-2">
                              {correctAnswerOption ? (
                                <span>
                                  <span className="whitespace-nowrap font-semibold">
                                    {correctAnswerKey} :{" "}
                                  </span>
                                  <span>{correctAnswerOption.text}</span>
                                </span>
                              ) : (
                                correctAnswerKey || "-"
                              )}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell
                          isSticky
                          className="text-center align-middle "
                        >
                          <Typography
                            variant="TSemibold16"
                            className="text-black mr-auto flex sm:hidden  !text-left  "
                          >
                            Status :
                          </Typography>
                          <div className="flex justify-center items-center  ">
                            <div className="w-[32px] h-[32px] rounded-full flex items-center justify-center bg-loss">
                              <MLPFlagIcon color="#000" />
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  }
                )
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
  const handleRowClick = (question: any) => {
    // Transform the question data to match the modal's expected structure
    const transformedData = question?.questionId
      ? {
          ...question.questionId,
          // Override with top-level topic if it exists
          topic: question?.topic || question?.questionId?.topic,
        }
      : question;
    setSelectedQuestion(transformedData);
    setIsModalOpen(true);
  };

  const renderActive = () => {
    switch (activeTab) {
      case "2":
        return (
          <FlaggedQuestionsComponent
            data={data?.tumor || []}
            totalPages={data?.pagination?.tumor?.totalPages}
            isLoading={isLoading}
            isTabChanging={isTabChanging}
            onRowClick={handleRowClick}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex flex-col"
      >
        <TabsList className="w-full justify-start bg-background !py-7 !px-0 ">
          <div
            ref={tabsContainerRef}
            className="custom-scroll flex w-full !px-0 gap-[10px] flex-row overflow-x-auto"
          >
            {tabs?.map((ls: any, index: number) => {
              return (
                <TabsTrigger
                  ref={(el) => {
                    if (el) {
                      tabRefs.current[ls?.value] = el;
                    }
                  }}
                  className={`!px-0 !text-lg !font-acorn !text-left !justify-start max-w-[300px] w-full !py-5   cursor-pointer border-none rounded-[16px]   h-[30px] ${activeTab === ls?.value ? "  text-black  !font-medium border-black  " : " !text-black border-black border-dashed"}   `}
                  key={index}
                  value={ls?.value}
                >
                  {ls?.title} :
                </TabsTrigger>
              );
            })}
          </div>
        </TabsList>
      </Tabs>

      <div className="  w-full">{renderActive()}</div>
      <QuestionDetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedQuestion(null);
        }}
        data={selectedQuestion}
      />
    </div>
  );
};

export default FlaggedQuestionsTab;
