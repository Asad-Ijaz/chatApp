"use client";
import React, { useMemo } from "react";
import { useFormik } from "formik";
import { Textarea } from "@repo/ui/components/ui/textarea";
import EmojiPicker from "emoji-picker-react";
import ToastController from "@/controllers/toastController";
import { BsEmojiSmile } from "react-icons/bs";
import { LfMessageSendIcon } from "@repo/ui/components/icons";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/ui/dropdown-menu";

const ReplyForm = ({ placeholder, loading, postSubmit, initialValues }: { placeholder: string, loading: boolean, postSubmit: (values: any, resetForm: () => void) => void, initialValues: any }) => {
  const IV = useMemo(() => {
    return {
      content: initialValues?.content,
    };
  }, [initialValues]);
  const formik = useFormik({
    initialValues: IV,
    onSubmit: (values, { resetForm }) => {
      if (!values.content.trim()) {
        ToastController.error("Post content or image is required!");
        return;
      }
      postSubmit(values, resetForm);
    },
  });

  const handleEmojiClick = (emojiObject) => {
    formik.setFieldValue("content", formik.values.content + emojiObject.emoji);
  };

  return (
    <form
      onSubmit={formik.handleSubmit}
      className={`${
        formik.values.content?.length
          ? "flex-col"
          : "items-center justify-between"
      } w-full flex gap-3 border-[1px] bg-white border-[#E9E9E9] rounded-[16px] p-3 `}
    >
      {/* Post Input Section */}
      <div className="flex-1">
        <Textarea
          placeholder={placeholder}
          value={formik.values.content || ""}
          onChange={formik.handleChange}
          name="content"
          rows={!formik.values.content?.length ? 1 : 3}
          className={`!p-0 !text-sm !bg-transparent !rounded-none max-h-[200px] !min-h-max !border-none !outline-none !resize-none focus:!ring-0`}
        />
      </div>
      <div className="flex items-center max-w-max ml-auto gap-1 relative">
        {/* Emoji Picker */}
        <DropdownMenu>
          <DropdownMenuTrigger className="outline-none hover:bg-gray-50 rounded-full p-2">
            <BsEmojiSmile className="text-[#7b7b7b] hover:cursor-pointer" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="!min-w-[130px] xl:!min-w-[170px]">
            <DropdownMenuItem>
              <EmojiPicker
                className="max-h-[calc(100vh-200px)] min-h-[300px]"
                onEmojiClick={handleEmojiClick}
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <hr className="h-[1px] w-[20px] rotate-90 bg-[#e9e9e9]" />
        {/* Post Button */}
        <button
          type="submit"
          disabled={loading}
          className="flex items-center text-primary"
        >
          {loading ? (
            <AiOutlineLoading3Quarters className="animate-spin text-sm" />
          ) : (
            <>
              
              <LfMessageSendIcon className={"!w-5 !h-5"} />
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ReplyForm;
