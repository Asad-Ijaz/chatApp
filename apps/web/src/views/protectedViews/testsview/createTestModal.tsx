import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SelectInput from "@repo/ui/components/shared/selectInput";
import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import MultiSelect from "@/components/ui/multiselect";
import { useTumours } from "../../../lib/hooks/useTumours";
import ModelBox from "@/components/shared/modelBox";
import { CALLBACK_STATUS } from "../../../lib/const";
import ToastController from "../../../controllers/toastController";
import { useTests } from "../../../lib/hooks/useTests";
import { useRouter } from "nextjs-toploader/app";
import { createTestValidationSchema } from "../../../lib/validations";

// Yup validation schema

const initialValues = {
  sessionTitle: "",
  numberOfQuestions: "",
  // timeLimit: "",
  topics: [] as string[],
};

const CreateTestModal = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const { tumours, isLoading } = useTumours({limit: 1000});
  const { createTestHandler } = useTests({});
  const [processing, setProcessing] = useState(false);
  const router = useRouter();
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (payload: any) => {
      ToastController.success(payload?.message || "Test created successfully.");
      onClose();
      router.push(
        `/tests/${payload?.data?.data?._id}?slug=${payload?.data?.data?.slug}&name=${payload?.data?.data?.sessionTitle}`
      );
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload || "Test creation failed.");
      setProcessing(false);
    },
  };
  const formik = useFormik<typeof initialValues>({
    initialValues: initialValues,
    validationSchema: createTestValidationSchema,
    onSubmit: async (values) => {
      console.log("Form values:", values);
      setProcessing(true);
      createTestHandler(values, (status: string, data: any) => {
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
    handleChange,
    handleBlur,
    setFieldValue,
    setFieldTouched,
    setFieldError,
    validateField,
  } = formik;

  return (
    <ModelBox
      open={open}
      onClose={onClose}
      title="Create New Test"
      titleClassName="!text-start"
      modelBoxContentClassName="!bg-[#FBF4E6]"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col 2xl:gap-10 gap-8 w-full  "
      >
        {/* Title Field */}
        <div className="flex flex-col gap-[18px] w-full">
          <Input
            {...getFieldProps("sessionTitle")}
            name="sessionTitle"
            className=" !bg-background"
            label="Title"
            placeholder="Write.."
            error={
              touched.sessionTitle && errors.sessionTitle
                ? errors.sessionTitle
                : ""
            }
           
          />

          {/* Number Field */}
          <Input
            {...getFieldProps("numberOfQuestions")}
            name="numberOfQuestions"
            className=" !bg-background"
            label="Number of Questions"
            type="number"
            placeholder="0"
            min={1}
            error={
              touched.numberOfQuestions && errors.numberOfQuestions
                ? errors.numberOfQuestions
                : ""
            }
           
          />

          {/* Time Select */}
          {/* <SelectInput
            // {...getFieldProps("timeLimit")}
            options={timeOptions}
            value={values.timeLimit}
            onChange={(value: string) => setFieldValue("timeLimit", value)}
            placeholder="Select"
            placeholderClassName=" !text-[#8D8D8B] "
            label="Time"
            itemClassName=" !text-white "
            triggerClassName=" !border-[1px] !text-black    !border-[#8D8D8B] !bg-background"
            error={
              touched.timeLimit && errors.timeLimit ? errors.timeLimit : ""
            }
          /> */}

          {/* Tumour Filter Select */}
          <MultiSelect
            label="Select Topic"
            singleSelect={false}
            // selectionLimit={1}
            closeOnSelect={true}
            hidePlaceholder={true}
            options={
              isLoading
                ? []
                : tumours?.map((tumour: any) => ({
                    name: tumour.name,
                    _id: tumour._id,
                  }))
            }
            selectedValues={
              isLoading || !values.topics || values.topics.length === 0
                ? []
                : tumours
                    ?.filter((topic: any) => values.topics.includes(topic._id))
                    .map((topic: any) => ({
                      name: topic.name,
                      _id: topic._id,
                    })) || []
            }
            onSelect={(selectedList, selectedItem) => {
              // Get all selected IDs from the selectedList
              const selectedIds = selectedList.map((item: any) => item._id);
              setFieldValue("topics", selectedIds);
              setFieldTouched("topics", true);
              setFieldError("topics", undefined);
            }}
            onRemove={(selectedList) => {
              // selectedList is the updated list after removal - extract IDs
              const selectedIds = selectedList.map((item: any) => item._id);
              setFieldValue("topics", selectedIds);
              setFieldTouched("topics", true);
              validateField("topics");
            }}
            placeholder={"Select Topics"}
            error={
              touched.topics &&
              errors.topics &&
              (!values.topics || values.topics.length === 0)
                ? (errors.topics as string)
                : undefined
            }
            touched={!!touched.topics}
          />
        </div>
        <Button
          type="submit"
          variant="default"
          className="w-full  "
          loading={processing}
          disabled={processing || isSubmitting}
        >
          Create Test
        </Button>
      </form>
    </ModelBox>
  );
};

export default CreateTestModal;

const timeOptions: { label: string; value: string }[] = [
  {
    label: "10 minutes",
    value: "10",
  },
  {
    label: "15 minutes",
    value: "15",
  },
  {
    label: "20 minutes",
    value: "20",
  },
  {
    label: "30 minutes",
    value: "30",
  },
];
