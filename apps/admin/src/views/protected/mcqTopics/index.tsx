"use client";

import React, { useState } from "react";
import { useQueryParams } from "../../../lib/hooks/helperHooks";
import DashboardNavbarV2 from "@/components/shared/dashboardLayout/dashboardNavabarV2";
import CreateTopicModal from "./createTopicModal";
import { CALLBACK_STATUS } from "../../../lib/utils/const";
import ToastController from "../../../lib/controllers/toastController";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
import { Typography } from "@/components/shared/typography";
import { MLPPencilIcon } from "@/components/shared/icons";
import TestCardSkeleton from "@/components/shared/skeletons/testCardSkeleton";
import { adminDashboardLinks } from "@/components/shared/dashboardLayout/dashboardLinks";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import TestCard, { TestCardMenuItem } from "@/components/shared/testCard";
import { useRouter } from "nextjs-toploader/app";
import { X } from "lucide-react";
import { useMcqTopics } from "../../../lib/hooks/useMcqTopics";

const McqTopicsView = () => {
  const { params, updateParams } = useQueryParams();
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchValue = params?.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "desc";
  const [modal, setModal] = useState<{ type: string; data: any } | null>(null);
  const [filters, setFilters] = useState<{ sortBy: string }>({ sortBy });

  const {
    topics,
    isLoading,
    deleteTopicHandler,
    createTopicHandler,
    updateTopicHandler,
  } = useMcqTopics({
    search: searchValue,
  });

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

  const handleDeleteTopic = (id: string) => {
    deleteTopicHandler(id, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  const handleCreteTopic = (values: any) => {
    const payload = {
      ...values,
      // topicCategory: "mcq",
    };
    console.log(payload,'createPayload')
    createTopicHandler(payload, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  const handleUpdateTopic = (id: string, values: any) => {
    console.log(id, values, "values in update topic");
    updateTopicHandler(
      id,
      { name: values?.name },
      (status: string, data?: any) => {
        const callback = functionCallBack[status];
        callback && callback(data);
      }
    );
  };

  const buttonChild = (
    <>
      <span className="text-white mt-1"> + Create New Topic</span>
    </>
  );
  console.log(topics, "topics");
  return (
    <>
      <DashboardNavbarV2
        title="MCQ Topics"
        onSearch={(value: string) => {
          setSearchLoading(true);
        }}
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
        onButtonClick={() =>
          setModal({
            type: "CREATE_TOPIC",
            data: null,
          })
        }
        sideBarLinks={adminDashboardLinks()}
        onSignOut={signoutHandler().handleSignOut}
        isLoading={isLoading || processing}
        currentSearchValue={searchValue}
        hideProfile={true}
      />
      <div className="2xl:px-[50px] md:px-[30px] px-4 pt-5 pb-5">
        <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
          {isLoading ? (
            <div className="grid w-full  grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 xl:grid-cols-4  gap-4  2xl:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TestCardSkeleton key={index} />
              ))}
            </div>
          ) : topics?.length > 0 ? (
            <div className=" h-full">
              <div className="grid w-full  grid-cols-1  sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4  gap-4  2xl:gap-5">
                {topics?.map((item: any, index: number) => {
                  const menuItems: TestCardMenuItem[] = [
                    {
                      label: "Update topic",
                      icon: <MLPPencilIcon color="#fff" className="h-4 w-4" />,
                      onClick: (id, data) => {
                        setModal({ type: "UPDATE_TOPIC", data: item });
                      },
                    },
                    {
                      label: "Delete topic",
                      icon: <X className="h-4 w-4" />,
                      onClick: (id, data) => {
                        setModal({ type: "DELETE_TOPIC", data: item });
                      },
                    },
                  ];

                  return (
                    <TestCard
                      key={index}
                      data={item}
                      isTest={true}
                      sessionTitle={item?.name}
                      onClick={(_id: string, slug: string, name: string) => {
                        router.push(`/tests/${_id}?slug=${slug}&name=${name}`);
                      }}
                      threeDots={true}
                      onCardClick={(_id: string) => {
                        console.log(_id, item?.name, "item name");
                        router.push(`/mcq-topics/${_id}?name=${item?.name}`);
                      }}
                      menuItems={menuItems}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
              <Typography
                variant="TMedium16"
                className="text-darkGrey !font-acorn"
              >
                No MCQ topics found
              </Typography>
            </div>
          )}
        </div>
      </div>

      {(modal?.type === "CREATE_TOPIC" || modal?.type === "UPDATE_TOPIC") && (
        <CreateTopicModal
          processing={processing}
          isOpen={
            modal?.type === "CREATE_TOPIC" || modal?.type === "UPDATE_TOPIC"
          }
          onClose={() => setModal(null)}
          data={modal?.type === "CREATE_TOPIC" ? null : modal?.data}
          onSubmit={(values: any) => {
            if (modal?.type === "CREATE_TOPIC") {
              handleCreteTopic(values);
            } else {
              handleUpdateTopic(modal?.data?._id, values);
            }
          }}
        />
      )}
      {modal?.type === "DELETE_TOPIC" && (
        <ConfirmationModal
          isOpen={modal?.type === "DELETE_TOPIC"}
          title="Delete MCQ Topic"
          text={`Are you sure you want to delete "${modal?.data?.name}" MCQ topic?`}
          buttonText="Delete"
          onDelete={() => handleDeleteTopic(modal?.data?._id)}
          loading={processing}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
};

export default McqTopicsView;
