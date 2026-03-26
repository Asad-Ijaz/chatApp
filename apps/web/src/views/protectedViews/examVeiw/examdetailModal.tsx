import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SelectInput from "@repo/ui/components/shared/selectInput";
import React, { useState } from "react";
import { useFormik } from "formik";
import ModelBox from "@/components/shared/modelBox";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import { useTests } from "../../../lib/hooks/useTests";
import { useRouter } from "nextjs-toploader/app";
import { createExamValidationSchema } from "../../../lib/validations";
import PaperTab from "./paperTab";
import { useExams } from "../../../lib/hooks/useExams";

const initialValues = {
  sessionTitle: "",
  extraTime: "",
  paper: "Paper 1",
};

const StartExamModal = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const { createExamHandler } = useExams({});
  const [processing, setProcessing] = useState(false);

  const router = useRouter();
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      ToastController.success(payload?.message || "Exam started successfully.");
      onClose();
      router.push(
        `/exams/${payload?.data?.data?._id}?slug=${payload?.data?.data?.slug}&name=${payload?.data?.data?.sessionTitle}`
      );
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload || "Exam starting failed.");
      setProcessing(false);
    },
  };
  const formik = useFormik<typeof initialValues>({
    initialValues: initialValues,
    validationSchema: createExamValidationSchema,
    onSubmit: async (values) => {
      console.log("Form values:", values);
      const apiPayload = {
        sessionTitle: values.sessionTitle,
        extraTime: values.extraTime ? Number(values.extraTime) : null,
        paper: values.paper,
      };
      console.log(apiPayload, "apiPayload");
      setProcessing(true);
      createExamHandler(apiPayload, (status: string, data: any) => {
        const callback =
          functionCallBack[status as keyof typeof functionCallBack] ||
          (() => {});
        if (callback) {
          callback(data);
        }
      });
    },
  });

  const {
    values,
    errors,
    touched,
    getFieldProps,
    handleSubmit,
    isSubmitting,
    setFieldValue,
  } = formik;

  return (
    <ModelBox
      open={open}
      onClose={onClose}
      title="Exam Details"
      modelBoxContentClassName="!max-w-[680px] w-full "
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col 2xl:gap-10 gap-8 w-full "
      >
        {/* Title Field */}
        <div className="flex flex-col gap-5 w-full">
          <Input
            {...getFieldProps("sessionTitle")}
            name="sessionTitle"
            label="Title"
            placeholder="Write.."
            className="!bg-background"
            error={
              touched.sessionTitle && errors.sessionTitle
                ? errors.sessionTitle
                : ""
            }
          />
          <PaperTab
            value={values.paper}
            onChange={(value) => setFieldValue("paper", value)}
            sessionTitle={values.sessionTitle}
          />

          {/* extra time select */}
          <SelectInput
            options={timeOptions}
            value={values.extraTime}
            onChange={(value: string) => setFieldValue("extraTime", value)}
            placeholder="Select"
            placeholderClassName=" !text-[#8D8D8B] "
            label="Extra Time"
            itemClassName=" !text-white "
            triggerClassName=" !border-[1px] !text-black !bg-background !border-[#8D8D8B]  "
            error={
              touched.extraTime && errors.extraTime ? errors.extraTime : ""
            }
          />
        </div>
        <Button
          type="submit"
          variant="default"
          className="!min-w-[195px] mx-auto  "
          loading={processing}
          disabled={processing || isSubmitting}
        >
          Start Exam
        </Button>
      </form>
    </ModelBox>
  );
};

export default StartExamModal;

const timeOptions: { label: string; value: string }[] = [
  {
    label: "15 minutes",
    value: "15",
  },
  {
    label: "30 minutes",
    value: "30",
  },
  {
    label: "45 minutes",
    value: "45",
  },
  {
    label: "60 minutes",
    value: "60",
  },
];
