"use client";
import DetailPageNavbar from "@/components/shared/dashboardLayout/detailPageNavbar";
import { capitalize, getPlainTextFromHtml } from "@/lib/helperFunction";
import React, { useCallback, useState, useMemo, memo } from "react";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSearchParams, useParams } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/ui/table";
import { TableSkelton } from "../../../components/shared/tableSkeleton";
import { Typography } from "@/components/shared/typography";
import { MLPDotsIcon, MLPPencilIcon } from "@/components/shared/icons";
import { TablePagination } from "../../../components/shared/tablePagination";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
import { CALLBACK_STATUS } from "../../../lib/utils/const";
import ToastController from "../../../lib/controllers/toastController";
import CreateTopicQuestionModel from "./createTopicQuestion/topicQuestionModelForm";
import { useSingleMcqTopicQuestions } from "../../../lib/hooks/useMcqTopics";
import TopicOfQuestionDetailModel from "./topicOfQuestionDetailModel";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import parse from "html-react-parser";
const SingleFlashCard = () => {
  const params = useParams();
  // const { params, updateParams } = useQueryParams();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams?.get("page") || 1);
  const searchValue = searchParams?.get("queryText") || "";
  const name = searchParams.get("name");
  const getTopicId = useMemo(
    () => (params?.singleMcqTopic as string) || "",
    [params?.singleMcqTopic]
  );
  console.log(getTopicId, "getTopicId in singleMcqTopics");
  const capitalizedSlug = capitalize(name || "");
  const [modal, setModal] = useState<{ type: string; data: any } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [currentSearchValue, setCurrentSearchValue] = useState(searchValue);
  const [createQuestionProcessing, setCreateQuestionProcessing] =
    useState(false);
  const [createQuestionModal, setCreateQuestionModal] = useState(false);
  const [updateQuestionProcessing, setUpdateQuestionProcessing] =
    useState(false);
  const {
    questions,
    isLoading,
    deleteQuestionByIdHandler,
    createQuestionHandler,
    updateQuestionHandler,
    pagination,
    numberOfQuestions,
  } = useSingleMcqTopicQuestions(getTopicId, {
    page: currentPage,
    limit: 100,
    search: searchValue,
  });
  console.log(questions, "singleTopicQuestions");
  const functionCallBack: Record<string, (payload: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      ToastController.success(payload);
      setModal(null);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };
  const createQuestionFunctionCallBack: Record<string, (payload: any) => void> =
    {
      [CALLBACK_STATUS.LOADING]: (payload: any) => {
        setCreateQuestionProcessing(payload);
      },
      [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
        ToastController.success(payload);
        setModal(null);
      },
      [CALLBACK_STATUS.ERROR]: (payload: any) => {
        ToastController.error(payload);
      },
    };
  const updateQuestionFunctionCallBack: Record<string, (payload: any) => void> =
    {
      [CALLBACK_STATUS.LOADING]: (payload: any) => {
        setUpdateQuestionProcessing(payload);
      },
      [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
        ToastController.success(payload);
        setModal(null);
      },
      [CALLBACK_STATUS.ERROR]: (payload: any) => {
        ToastController.error(payload);
      },
    };
  const handleDeleteQuestion = (id: string) => {
    console.log(id, "id in handleDeleteQuestion");
    deleteQuestionByIdHandler(id, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  const handleCloseCreateQuestionModal = useCallback(() => {
    setCreateQuestionModal(false);
  }, []);

  const handleSubmitCreateQuestion = useCallback(
    (data: any) => {
      console.log("Parent received data:", data);
      createQuestionHandler(data, (status: string, data?: any) => {
        const callback = createQuestionFunctionCallBack[status];
        callback && callback(data);
      });
    },
    [createQuestionHandler]
  );
  const handleSubmitUpdateQuestion = useCallback(
    (data: any) => {
      console.log("Parent received data:", data);
      const { topicId, topic, ...payload } = data;

      const questionId = modal?.data?._id || modal?.data?.id;
      console.log(
        questionId,
        payload,
        modal?.data,
        "questionId, payload, and modal.data in handleSubmitUpdateQuestion"
      );

      if (!questionId) {
        console.error("Question ID is missing in modal data");
        ToastController.error("Question ID is missing");
        return;
      }

      updateQuestionHandler(
        questionId,
        payload,
        (status: string, data?: any) => {
          const callback = updateQuestionFunctionCallBack[status];
          callback && callback(data);
        }
      );
    },
    [updateQuestionHandler, modal]
  );
  const breadCrumbOptions = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "MCQ Topics",
      href: "/mcq-topics",
    },
    {
      label: `${name} Questions`,
      href: `/mcq-topics/${name}`,
    },
  ];
  const buttonChild = (
    <>
      <span className="text-white mt-1"> + Create New Question</span>
    </>
  );
  return (
    <div className=" ">
      <DetailPageNavbar
        title={`${name} Questions  `}
        options={breadCrumbOptions}
        onSignOut={signoutHandler()?.handleSignOut}
        buttonChild={buttonChild}
        isLoading={isLoading}
        numberOfQuestions={numberOfQuestions}
        onButtonClick={() => {
          setModal({
            type: "CREATE_QUESTION",
            data: null,
          });
        }}
        currentSearchValue={currentSearchValue}
        hideProfile={true}
      />

      <div className="mt-5 max-w-[calc(100vw-300px)] min-w-full w-full   2xl:px-[50px] md:px-[30px] px-4">
        <Table
          containerClass="!min-w-full  "
          innerContainerClass="max-h-[600px]"
        >
          <TableHeader className="sticky top-0 z-20 bg-black">
            <TableRow className="">
              <TableHead className="bg-black hover:!bg-black !text-white">
                Unique ID
              </TableHead>
              <TableHead className="bg-black hover:!bg-black !text-white">
                Question
              </TableHead>

              <TableHead className="bg-black hover:!bg-black !text-white">
                Answer
              </TableHead>
              <TableHead
                isSticky
                className="text-center bg-black hover:!bg-black !text-white sticky top-0 right-0 z-30"
              >
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableSkelton rowsNumber={5} columnNumber={4} />
            ) : questions?.length === 0 ? (
              <TableRow key="no-topics">
                <TableCell rowSpan={4} colSpan={4} className="text-center">
                  <Typography className="text-gray-500">
                    No questions found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              questions?.map((question: any, index: number) => (
                <TableRow
                  key={index}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() =>
                    setModal({
                      type: "TOPIC_OF_QUESTION_DETAIL",
                      data: question,
                    })
                  }
                >
                  <TableCell className="" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Unique ID :
                      </Typography>
                      <div
                        title={question?.uniqueId}
                        className=" break-words whitespace-normal line-clamp-2"
                      >
                        {question?.uniqueId}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Question :
                      </Typography>
                      <div
                        title={getPlainTextFromHtml(
                          question?.questionText || ""
                        )}
                        className="sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal line-clamp-2"
                      >
                        
                          <div className=" !p-0 break-words whitespace-normal line-clamp-2">
                            {parse(question?.questionText || "")}
                          </div>
                       
                      </div>
                    </div>
                  </TableCell>

                  <TableCell mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Answer :
                      </Typography>
                      <div
                        title={getPlainTextFromHtml(
                          question?.correctAnswer || ""
                        )}
                        className="w-full sm:min-w-[250px]  sm:max-w-[300px] break-words whitespace-normal flex items-start gap-2"
                      >
                        <div className="flex-1 line-clamp-2">
                          {parse(question?.correctAnswer || "")}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell
                    isSticky
                    className="text-center align-middle justify-center flex items-center gap-2 "
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Typography
                      variant="TSemibold16"
                      className="text-black mr-auto flex sm:hidden  !text-left  "
                    >
                      Actions :
                    </Typography>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className={cn(
                            "w-8 h-8 cursor-pointer rounded-full flex items-center justify-center bg-card"
                          )}
                        >
                          <MLPDotsIcon className="" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="max-w-[160px] rounded-[12px]"
                      >
                        <DropdownMenuItem
                          onClick={() => {
                            setCreateQuestionModal(true);
                            setModal({
                              type: "UPDATE_QUESTION",
                              data: question,
                            });
                          }}
                          className="flex items-center gap-2 cursor-pointer py-2"
                        >
                          <MLPPencilIcon color="#fff" className="h-4 w-4" />
                          <span>Update question</span>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setModal({
                              type: "DELETE_QUESTION",
                              data: question,
                            });
                          }}
                          className="flex items-center gap-2 cursor-pointer py-2"
                        >
                          <X className="h-4 w-4" />
                          <span>Delete question</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex sm:justify-end justify-center 2xl:px-[50px] px-[30px]">
        <TablePagination
          totalPages={pagination?.totalPages}
          paginationItemClass=""
        />
      </div>
      {modal?.type === "TOPIC_OF_QUESTION_DETAIL" && (
        <TopicOfQuestionDetailModel
          isOpen={modal?.type === "TOPIC_OF_QUESTION_DETAIL"}
          onClose={() => setModal(null)}
          data={modal?.data}
        />
      )}
      {(modal?.type === "CREATE_QUESTION" ||
        modal?.type === "UPDATE_QUESTION") && (
        <CreateTopicQuestionModel
          isOpen={
            modal?.type === "CREATE_QUESTION" ||
            modal?.type === "UPDATE_QUESTION"
          }
          onClose={() => setModal(null)}
          topicId={getTopicId}
          question={modal?.data}
          onSubmit={
            modal?.type === "CREATE_QUESTION"
              ? handleSubmitCreateQuestion
              : handleSubmitUpdateQuestion
          }
          processing={
            modal?.type === "CREATE_QUESTION"
              ? createQuestionProcessing
              : updateQuestionProcessing
          }
        />
      )}

      {modal?.type === "DELETE_QUESTION" && (
        <ConfirmationModal
          isOpen={modal?.type === "DELETE_QUESTION"}
          title="Delete Question"
          text={`Are you sure you want to delete this "${modal?.data?.uniqueId}" unique id question?`}
          buttonText="Delete"
          onDelete={() => handleDeleteQuestion(modal?.data?._id)}
          loading={processing}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
};

export default SingleFlashCard;
