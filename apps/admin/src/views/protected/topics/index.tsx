"use client";

import React, { useState } from "react";
import { useQueryParams } from "../../../lib/hooks/helperHooks";
import DashboardNavbarV2 from "@/components/shared/dashboardLayout/dashboardNavabarV2";
import { useTopics } from "../../../lib/hooks/usetopics";
import CreateTopicModal from "./createTopicModal";
import { CALLBACK_STATUS } from "../../../lib/utils/const";
import ToastController from "../../../lib/controllers/toastController";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";
import { Typography } from "@/components/shared/typography";
import { MLPPencilIcon } from "@/components/shared/icons";
import TestCardSkeleton from "@/components/shared/skeletons/testCardSkeleton";
import { adminDashboardLinks } from "@/components/shared/dashboardLayout/dashboardLinks";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { TestCardMenuItem } from "@/components/shared/testCard";
import { useRouter } from "nextjs-toploader/app";
import { X } from "lucide-react";

import FolderTopicCard from "@/components/shared/folderTopicCard";
import { FolderCardMenuItem } from "@/components/shared/folderCard";
import { Plus } from "lucide-react";
import FolderAccordion from "@/components/shared/folderAccordion";
const FlashcardsView = () => {
  const { params, updateParams } = useQueryParams();
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const searchValue = params?.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "desc";
  const [modal, setModal] = useState<{ type: string; data: any } | null>(null);
  const [filters, setFilters] = useState<{ sortBy: string }>({ sortBy });
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set()
  );

  const {
    folders,
    isLoading,
    createFolderHandler,
    deleteTopicHandler,
    deleteFolderHandler,
    createTopicHandler,
    updateTopicHandler,
  } = useTopics({
    search: searchValue,
  });
  console.log(folders, "folders");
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

  const handleCreateFolder = (values: any) => {
    const payload: any = {
      name: values?.name,
    };
    createFolderHandler(payload, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  const handleCreteTopic = (values: any) => {
    const payload: any = {
      name: values?.name,
      // topicCategory: "descriptive",
    };
    // If folderId is provided in modal data, add it to payload
    if (modal?.data?.folderId) {
      payload.folderId = modal.data.folderId;
    }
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

  const handleDeleteFolder = (id: string, data?: any) => {
    setModal({
      type: "DELETE_FOLDER",
      data: { _id: id, name: data?.name || "" },
    });
  };

  const buttonChild = (
    <>
      <span className="text-white mt-1"> + Create New Folder</span>
    </>
  );

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };
  return (
    <>
      <DashboardNavbarV2
        title="Flashcards"
        onSearch={(value: string) => {
          // Search is handled by SharedInput updating URL params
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
            type: "CREATE_FOLDER",
            data: null,
          })
        }
        sideBarLinks={adminDashboardLinks()}
        onSignOut={signoutHandler().handleSignOut}
        isLoading={isLoading || processing}
        currentSearchValue={searchValue}
        hideProfile={true}
      />
      <div className="2xl:px-[50px] md:px-[30px] px-4 py-5">
        <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
          {isLoading ? (
            <div className="grid w-full  grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 xl:grid-cols-3  gap-4  2xl:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TestCardSkeleton key={index} />
              ))}
            </div>
          ) : folders?.length > 0 ? (
            <div className="h-full">
              <div className="flex flex-col gap-4 2xl:gap-5 w-full">
                {folders?.map((item: any, index: number) => {
                  const folderId = item?._id || item?.id || `folder-${index}`;
                  const isExpanded = expandedFolders.has(folderId);
                  const folderMenuItems: FolderCardMenuItem[] = [
                    {
                      label: "Create Topic",
                      icon: <Plus className="h-4 w-4" />,
                      onClick: (id, data) => {
                        setModal({
                          type: "CREATE_TOPIC",
                          data: { folderId: id },
                        });
                      },
                    },
                    {
                      label: "Delete Folder",
                      icon: <X className="h-4 w-4" />,
                      onClick: (id, data) => {
                        handleDeleteFolder(id, data);
                      },
                      className: "text-white",
                    },
                  ];
                  return (
                    <FolderAccordion
                      key={index}
                      data={item}
                      menuItems={folderMenuItems}
                      expanded={isExpanded}
                      onToggle={(expanded) => {
                        if (expanded) {
                          setExpandedFolders((prev) =>
                            new Set(prev).add(folderId)
                          );
                        } else {
                          setExpandedFolders((prev) => {
                            const newSet = new Set(prev);
                            newSet.delete(folderId);
                            return newSet;
                          });
                        }
                      }}
                      renderAsGrid={false}
                    >
                      {!item?.topics || item?.topics?.length === 0 ? null : (
                        <div className="grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 2xl:gap-5">
                          {item?.topics?.map(
                            (topic: any, topicIndex: number) => {
                              const menuItems: TestCardMenuItem[] = [
                                {
                                  label: "Update topic",
                                  icon: (
                                    <MLPPencilIcon
                                      color="#fff"
                                      className="h-4 w-4"
                                    />
                                  ),
                                  onClick: (id, data) => {
                                    setModal({
                                      type: "UPDATE_TOPIC",
                                      data: { ...topic, folder: item },
                                    });
                                  },
                                },
                                {
                                  label: "Delete topic",
                                  icon: <X className="h-4 w-4" />,
                                  onClick: (id, data) => {
                                    setModal({
                                      type: "DELETE_TOPIC",
                                      data: { ...topic, folder: item },
                                    });
                                  },
                                },
                              ];
                              return (
                                <FolderTopicCard
                                  key={topicIndex}
                                  data={topic}
                                  isTest={true}
                                  sessionTitle={topic?.name}
                                  isFlashcardTopic={true}
                                  onClick={(
                                    _id: string,
                                    slug: string,
                                    name: string
                                  ) => {
                                    router.push(
                                      `/tests/${_id}?slug=${slug}&name=${name}`
                                    );
                                  }}
                                  threeDots={true}
                                  onCardClick={(_id: string) => {
                                    console.log(_id, topic?.name, "item name");
                                    router.push(
                                      `/flashcards/${_id}?name=${topic?.name}`
                                    );
                                  }}
                                  menuItems={menuItems}
                                />
                              );
                            }
                          )}
                        </div>
                      )}
                    </FolderAccordion>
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
                No flashcards found
              </Typography>
            </div>
          )}
        </div>
      </div>

      {modal?.type === "CREATE_FOLDER" && (
        <CreateTopicModal
          title="Create Folder"
          buttonText="Create Folder"
          processing={processing}
          isOpen={modal?.type === "CREATE_FOLDER"}
          onClose={() => setModal(null)}
          label="Folder Name"
          placeholder="Enter folder name"
          onSubmit={(values: any) => {
            handleCreateFolder(values);
          }}
        />
      )}
      {(modal?.type === "CREATE_TOPIC" || modal?.type === "UPDATE_TOPIC") && (
        <CreateTopicModal
          processing={processing}
          isOpen={
            modal?.type === "CREATE_TOPIC" || modal?.type === "UPDATE_TOPIC"
          }
          onClose={() => setModal(null)}
          data={modal?.type === "CREATE_TOPIC" ? null : modal?.data}
          label="Topic Name"
          placeholder="Enter topic name"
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
          title="Delete Flashcard"
          text={`Are you sure you want to delete "${modal?.data?.name}" topic from "${modal?.data?.folder?.name}" flashcard?`}
          buttonText="Delete"
          onDelete={() => handleDeleteTopic(modal?.data?._id)}
          loading={processing}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "DELETE_FOLDER" && (
        <ConfirmationModal
          isOpen={modal?.type === "DELETE_FOLDER"}
          title="Delete Folder"
          text={`Are you sure you want to delete this folder? All topics within this folder "${modal?.data?.name}" will also be deleted.`}
          buttonText="Delete"
          onDelete={() => {
            if (modal?.data?._id) {
              deleteFolderHandler(
                modal.data._id,
                (status: string, data?: any) => {
                  const callback = functionCallBack[status];
                  callback && callback(data);
                }
              );
            }
          }}
          loading={processing}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
};

export default FlashcardsView;
