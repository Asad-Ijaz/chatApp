"use client";
import React, { useState } from "react";
import { useSingleQuestion } from "../../../../lib/hooks/useQuestions";
import { CALLBACK_STATUS } from "../../../../lib/utils/const";
import ToastController from "../../../../lib/controllers/toastController";
import { useParams, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import DetailPageNavbar from "@/components/shared/dashboardLayout/detailPageNavbar";
import CreateUpdateForm from "./createUpdateForm";
import SplashLoader from "@repo/ui/components/shared/splashLoader";
import { capitalize } from "@/lib/helperFunction";
import { signoutHandler } from "../../../../components/shared/signoutHandler";

const CreateUpdateQuestionView = () => {
  // ALL HOOKS MUST BE CALLED FIRST, IN THE SAME ORDER EVERY RENDER
  const [processing, setProcessing] = useState(false);
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  const { question, isLoading, createQuestionHandler, updateQuestionHandler } =
    useSingleQuestion(id);

  // All non-hook code after all hooks
  const questionSlug = params?.createUpdateQuestions as string;
  const capitalizedSlug = capitalize(questionSlug || "");
  const breadCrumbOptions = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Questions",
      href: "/questions",
    },
    {
      label: `${capitalizedSlug} Question`,
      href: `/questions/${questionSlug}`,
    },
  ];

  const functionCallBack: Record<string, (payload: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      ToastController.success(payload);
      router.push(`/questions`);
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };
  const handleFormSubmit = (data: any, topic: string) => {
    if (id) {
      const payload: any = {
        ...data,
        topic: topic,
      };
      console.log(payload, "payload");
      updateQuestionHandler(id, payload, (status: string, data?: any) => {
        const callback = functionCallBack[status];
        callback && callback(data);
      });
    } else {
      console.log(data, "datainTopic");
      createQuestionHandler(topic, data, (status: string, data?: any) => {
        const callback = functionCallBack[status];
        callback && callback(data);
      });
    }
  };

  const questionMatchesId = id ? question?._id === id : true;
  const showLoader = id && (isLoading || !questionMatchesId);

  return (
    <>
      {showLoader && <SplashLoader />}
      <div style={{ display: showLoader ? "none" : "block" }}>
        <DetailPageNavbar
          title={`${capitalizedSlug} Question`}
          options={breadCrumbOptions}
          onSignOut={signoutHandler()?.handleSignOut}
          hideProfile={true}
        />
        <div className="2xl:px-[50px] px-[30px]  ">
          <CreateUpdateForm
            question={id && questionMatchesId ? question : null}
            processing={processing}
            onSubmit={handleFormSubmit}
          />
        </div>
      </div>
    </>
  );
};

export default CreateUpdateQuestionView;
