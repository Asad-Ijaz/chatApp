import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useFormik } from "formik";
import React from "react";
import * as Yup from "yup";

const CreateTopicModal = ({
  isOpen,
  onClose,
  data,
  onSubmit,
  processing,
  title,
  buttonText,
  label,
  placeholder,
}: {
  isOpen?: boolean;
  onClose: () => void;
  data?: any;
  onSubmit: (values: any) => void;
  processing?: boolean;
  title?: string;
  buttonText?: string;
  label?: string;
  placeholder?: string;
}) => {
  const formik = useFormik({
    initialValues: {
      name: data?.name || "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required(
        label ? `${label} is required` : "Topic name is required"
      ),
    }),
    onSubmit: onSubmit,
  });
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[600px] ">
        <DialogHeader>
          <DialogTitle>
            {title || (data?._id ? "Update Topic" : "Create Topic")}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={formik.handleSubmit}
          className="flex flex-col gap-6 mt-8"
        >
          <div className="space-y-4">
            <Input
              type="text"
              label={label || "Topic Name"}
              placeholder={placeholder || "Enter topic name"}
              className="bg-background "
              error={
                formik.touched.name && formik.errors.name
                  ? (formik.errors.name as string)
                  : undefined
              }
              {...formik.getFieldProps("name")}
            />
          </div>
          <div className="grid grid-cols-2  justify-center gap-2 w-full mt-8  ">
            <Button variant="outline" onClick={onClose} className="   ">
              Cancel
            </Button>
            <Button type="submit" loading={processing}>
              {buttonText || (data?._id ? "Save Changes" : "Create Topic")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTopicModal;
