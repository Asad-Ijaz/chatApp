"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/ui/table";
import React, { useState } from "react";
import { TablePagination } from "../../../components/shared/tablePagination";
import { useQueryParams } from "../../../lib/hooks/helperHooks";
import DashboardNavbarV2 from "@/components/shared/dashboardLayout/dashboardNavabarV2";
import { Button } from "@/components/ui/button";
import { CALLBACK_STATUS } from "../../../lib/utils/const";
import ToastController from "../../../lib/controllers/toastController";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
import { formatDate } from "@repo/ui/lib/helperFunction";
import { Typography } from "@/components/shared/typography";
import { MLPDeleteIcon, MLPTestsIcon } from "@/components/shared/icons";
import { TableSkelton } from "../../../components/shared/tableSkeleton";
import { useQuestions } from "../../../lib/hooks/useQuestions";
// import { useRouter } from ";
import { adminDashboardLinks } from "@/components/shared/dashboardLayout/dashboardLinks";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useRouter } from "nextjs-toploader/app";
import parse from "html-react-parser";

const QuestionsView = () => {
  const { params, updateParams } = useQueryParams();
  const [processing, setProcessing] = useState(false);
  const currentPage = Number(params?.get("page") || 1);
  const searchValue = params?.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "desc";
  const [modal, setModal] = useState<{ type: string; data: any } | null>(null);
  const [filters, setFilters] = useState<{ sortBy: string }>({ sortBy });
  const router = useRouter();
  const { questions, isLoading, pagination, deleteQuestionHandler } =
    useQuestions({
      page: currentPage,
      limit: 10,
      search: searchValue,
      sortBy: sortBy,
    });
  console.log(questions, "@questions");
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

  const handleDeleteQuestion = (id: string) => {
    deleteQuestionHandler(id, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  const buttonChild = (
    <>
      <span className="text-white mt-1"> + Create New Question</span>
    </>
  );

  return (
    <>
      <DashboardNavbarV2
        title="Questions"
        onSearch={() => {}}
        searchPlaceholder="Search"
        filters={filters}
        setFilters={(newFiltersOrUpdater) => {
          setFilters((prevFilters) => {
            const newFilters =
              typeof newFiltersOrUpdater === "function"
                ? newFiltersOrUpdater(prevFilters)
                : newFiltersOrUpdater;
            updateParams({ sortBy: newFilters.sortBy });
            return newFilters;
          });
        }}
        buttonChild={buttonChild && buttonChild}
        onButtonClick={() => {
          router.push("/questions/create");
          setModal({
            type: "CREATE_QUESTION",
            data: null,
          });
        }}
        sideBarLinks={adminDashboardLinks()}
        onSignOut={signoutHandler().handleSignOut}
        hideProfile={true}
      />

      <div className="h-[450px] min-w-full  max-w-[calc(100vw-300px)]  2xl:px-[50px] md:px-[30px] px-4 overflow-y-auto  ">
        <Table containerClass="min-w-full">
          <TableHeader>
            <TableRow>
              <TableHead>Questions</TableHead>
              <TableHead>Topic</TableHead>
              <TableHead>Created At</TableHead>

              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkelton rowsNumber={5} columnNumber={4} />
            ) : !isLoading && questions?.length === 0 ? (
              <TableRow key="no-topics">
                <TableCell colSpan={4} className="text-center">
                  <Typography className="text-gray-500">
                    No questions found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              questions?.map((item: any) => (
                <TableRow key={item?._id}>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    <div className="ql-snow qlsnowEditor">
                      <div className="ql-editor !p-0">
                        {parse(item?.questionText || "")}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {item?.topic?.name}
                  </TableCell>
                  <TableCell>{formatDate(item?.createdAt)}</TableCell>

                  <TableCell className="flex gap-2 justify-center">
                    <Button
                      variant="outline"
                      size="icon"
                      className="!min-w-0 hover:bg-red-50 hover:border-red-200"
                      onClick={() =>
                        setModal({ type: "DELETE_QUESTION", data: item })
                      }
                    >
                      <MLPDeleteIcon color="#EF4444" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="!min-w-0 hover:bg-red-50 hover:border-red-200"
                      onClick={() =>
                        router.push(`/questions/update?id=${item?._id}`)
                      }
                    >
                      <MLPTestsIcon color="#317DF4" className="!size-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {/* Pagination */}
      <div className="flex sm:justify-end justify-center 2xl:px-[50px] px-[30px]">
        <TablePagination
          totalPages={pagination?.totalPages}
          paginationItemClass=""
        />
      </div>

      {modal?.type === "DELETE_QUESTION" && (
        <ConfirmationModal
          isOpen={modal?.type === "DELETE_QUESTION"}
          title="Delete Question"
          text={`Are you sure you want to delete "${modal?.data?.uniqueId}" question?`}
          buttonText="Delete"
          onDelete={() => handleDeleteQuestion(modal?.data?._id)}
          loading={processing}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
};

export default QuestionsView;
