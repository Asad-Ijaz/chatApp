import {
  MLPNumberOfQuestionsIcon,
  MLPPencilIcon,
  MLPTimeIcon,
} from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { useEffect } from "react";

const PaperTab = ({
  value,
  onChange,
  sessionTitle,
}: {
  value?: string;
  onChange?: (value: string) => void;
  sessionTitle?: string;
}) => {
  const tabs: { title: string; value: string }[] = [
    {
      title: "Paper1",
      value: "Paper 1",
    },
    { title: "Paper2", value: "Paper 2" },
  ];
  const [activeTab, setActiveTab] = React.useState<string>(
    value || tabs[0]?.value || "Paper 1"
  );

  useEffect(() => {
    if (value !== undefined) {
      setActiveTab(value);
    }
  }, [value]);

  const handleTabChange = (newValue: string) => {
    setActiveTab(newValue);
    onChange?.(newValue);
  };
  const topicQuestionArray = {
    Paper1: [
      {
        title: "Respiratory",
        questions: "24",
      },
      {
        title: "Urology",
        questions: "24",
      },
      {
        title: "Head and Neck",
        questions: "24",
      },
      {
        title: "Skin",
        questions: "12",
      },
      {
        title: "CNS",
        questions: "12",
      },
      {
        title: "Gynaecology",
        questions: "24",
      },
    ],
    Paper2: [
      {
        title: "Breast",
        questions: "24",
      },
      {
        title: "Lower Gastrointestinal",
        questions: "24",
      },
      {
        title: "Upper Gastrointestinal",
        questions: "16",
      },
      {
        title: "Haematology",
        questions: "8",
      },
      {
        title: "Miscellaneous",
        questions: "36",
      },
      {
        title: "Radiology and Imaging",
        questions: "12",
      },
    ],
  };
  const questionsTimeArray = [
    {
      icon: <MLPNumberOfQuestionsIcon />,

      title: "Number of Questions",
      value: "120",
    },
    {
      icon: <MLPTimeIcon color="#616161" />,
      title: "Time",
      value: "180  ",
    },
  ];
  const PaperComponent = ({
    data,
    sessionTitle,
  }: {
    data: any;
    sessionTitle?: string;
  }) => {
    return (
      <div className="flex flex-col gap-4 w-full ">
        <div className="bg-card p-4 rounded-[12px] flex flex-col gap-4 w-full">
          {/* <div className="flex flex-col gap-[10px]"> */}
          <div className="flex flex-row gap-[10px]">
            <div className="flex-1 flex flex-col  gap-[10px]">
              <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 2xl:gap-10 gap-5">
                {data?.map((ls: any, index: number) => {
                  return (
                    <div className="flex flex-col gap-[10px]" key={index}>
                      <Typography
                        variant="TMedium16"
                        className="!text-darkGrey"
                      >
                        {ls?.title}
                      </Typography>
                      <Typography variant="TMedium16">{`${ls?.questions} Questions`}</Typography>
                    </div>
                  );
                })}
              </div>
            </div>{" "}
          </div>
          {}
        </div>
        <div className="grid sm:grid-cols-2 grid-cols-1    gap-5">
          {questionsTimeArray?.map((ls: any, index: number) => {
            return (
              <div
                className="bg-card  rounded-[12px] p-4 w-full flex flex-row gap-[10px]"
                key={index}
              >
                <div className="w-6">{ls?.icon}</div>
                <div className="flex flex-1 gap-[10px] flex-col">
                  <Typography variant="TMedium16" className="!text-darkGrey">
                    {ls?.title}
                  </Typography>
                  <Typography variant="TMedium16">{`${ls?.value} minutes `}</Typography>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  const renderActive = () => {
    switch (activeTab) {
      case "Paper 1":
        return (
          <PaperComponent
            data={topicQuestionArray.Paper1}
            sessionTitle={sessionTitle}
          />
        );
      case "Paper 2":
        return (
          <PaperComponent
            data={topicQuestionArray.Paper2}
            sessionTitle={sessionTitle}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex w-full flex-col gap-4 mt-5   ">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="  flex flex-col gap-3    "
      >
        <TabsList className="pb-3  justify-start  ">
          <div className="  custom-scroll flex max-w-max w-full ml-0 gap-[10px]  flex-row overflow-x-auto  bg-card rounded-[30px] p-[5px]">
            {tabs?.map((ls: any, index: number) => {
              return (
                <TabsTrigger
                  className={` !text-sm   !font-ttCommons cursor-pointer border rounded-[16px] min-w-[122px] h-[30px] ${activeTab === ls?.value ? "!bg-black text-white  !font-medium border-black  " : " !text-black border-black border-dashed"}   `}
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

      <div className="  rounded-b-[20px] w-full  ">{renderActive()}</div>
    </div>
  );
};

export default PaperTab;
