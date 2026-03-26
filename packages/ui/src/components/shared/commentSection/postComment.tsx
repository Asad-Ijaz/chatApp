"use client";
import ToastController from "@/controllers/toastController";
import Image from "next/legacy/image";
import React, { useState } from "react";
import moment from "moment";
import { CALLBACK_STATUS } from "@/lib/const";
import { useCommunitySinglePage } from "@/lib/hooks/communityHooks";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CommentReplies from "./commentReplies";
import { LfCloseIcon, LfDeleteIcon, LfEditIcon } from "@/components/icons";
import CommentForm from "@repo/ui/components/shared/company_worker/community/postSection/commentForm";
import ReplyForm from "./replyForm";
import { Typography } from "@repo/ui/components/ui/typography";
import { BUCKET_URL } from "@repo/ui/utils/const/app.consts";

const PostComment = ({ ls }: { ls: any }) => {
  const [replyClicked, setIsReplyClicked] = useState(false);
  const [isEdit, setEdit] = useState(null);
  const handleReplyClicked = () => {
    setIsReplyClicked((prev) => !prev); // Toggle reply box visibility
  };
  const defaultImage = "/assets/images/image-placeholder.svg";
  const commentImage = !!ls?.user
    ? ls?.user?.profilePhoto?.sourceKey
      ? `${BUCKET_URL}/${ls?.user?.profilePhoto?.sourceKey}`
      : defaultImage
    : !!ls?.company
      ? ls?.company?.profilePhoto?.sourceKey
        ? `${BUCKET_URL}/${ls?.company?.profilePhoto?.sourceKey}`
        : defaultImage
      : "/assets/images/smallLogo.svg";

  const name =
    (!!ls?.user && ls?.user?.firstName) ||
    (!!ls?.company && ls?.company?.companyName) ||
    "Admin";
  const desc =
    (!!ls?.user && `@${ls?.user?.username}`) ||
    (!!ls?.company && ls?.company?.tagline) ||
    "@liquipool_admin";

  const [isProcessing, setProcessing] = useState(null);
  const functionCallBack = {
    [CALLBACK_STATUS.LOADING]: (payload) => {
      // setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (message, resetForm) => {
      setEdit(null);
      setIsReplyClicked(null);
      resetForm && resetForm();
      setProcessing(null);
    },
    [CALLBACK_STATUS.ERROR]: (payload) => {
      ToastController.error(payload);
      setProcessing(null);
    },
  };
  const { handleReplyComment, handleDeleteComment, handleUpdateComment } =
    useCommunitySinglePage();

  const submitCommentReply = (d, resetForm) => {
    const payload = d;
    setProcessing({ type: "reply", id: ls?._id });
    handleReplyComment(payload, ls?._id, (status, payload) =>
      functionCallBack[status](payload, resetForm)
    );
  };
  const updateComment = (d, resetForm) => {
    const payload = d;
    setProcessing({ type: "update", id: ls?._id });
    handleUpdateComment(payload, ls?._id, (status, payload) =>
      functionCallBack[status](payload, resetForm)
    );
  };
  const deleteComment = () => {
    setProcessing({ type: "delete", id: ls?._id });
    handleDeleteComment(ls?._id, (status, payload) =>
      functionCallBack[status](payload)
    );
  };
  return (
    <div className="flex flex-col gap-2 relative">
      {/* Comment Section */}
      {/* {ls?.commentReplies?.length > 0 && (
        <div className="h-[72%] top-0 absolute left-3 w-[1px] content-[' '] bg-lightGray" />
      )} */}
      <div className="flex gap-2 w-full items-start">
        <div className="flex min-w-[24px] w-[24px] h-[24px] rounded-full relative">
          <Image
            src={commentImage}
            alt="Profile Image"
            width={24}
            height={24}
            className="rounded-full z-[1] relative w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col w-full">
          <div className="flex justify-between max-w-max items-center gap-1">
            <Typography variant="caption" weight="medium">
              {name}
            </Typography>
            <Typography variant="captionXS" color="darkestGray" className="mt-[1px]">
              • {moment(ls?.createdAt).fromNow()}
            </Typography>
          </div>
          <div>
            <Typography variant="cardCaption" color="darkGray">
              {desc}
            </Typography>
          </div>
          <div className="flex items-center flex-1 mt-1 gap-2 group">
            {isEdit?._id === ls?._id ? (
              <div className="relative mt-1 min-w-[90%] flex">
                <CommentForm
                  loading={
                    isProcessing?.id === ls?._id &&
                    isProcessing?.type === "update"
                  }
                  postSubmit={updateComment}
                  placeholder={"Write a comment."}
                  initialValues={isEdit}
                  imgSrc={commentImage}
                />
                <div onClick={() => setEdit(null)}>
                  <LfCloseIcon className="absolute z-[1] text-xs cursor-pointer text-forgotPassword flex items-center justify-center -top-2 -right-2 w-5 h-5 rounded-full bg-white border border-lightGray p-1" />
                </div>
              </div>
            ) : (
              <div className="flex max-w-[90%] p-[10px] bg-[#f4f4f4] mt-[2px] border-[#e9e9e9] rounded-tl-[2px] rounded-tr-[8px] rounded-b-[8px]">
                <Typography variant="caption">{ls?.content}</Typography>
              </div>
            )}
            {isProcessing?.id === ls?._id && isProcessing?.type === "delete" ? (
              <AiOutlineLoading3Quarters className="mt-1 animate-spin text-[10px]" />
            ) : (
              <div className="flex items-center gap-1">
                {isEdit?._id !== ls?._id && (
                  <div
                    className="group-hover:opacity-100 cursor-pointer opacity-0 text-secondary"
                    onClick={() => setEdit(ls)}
                  >
                    <LfEditIcon className={"!w-[26px] !h-[26px]"} />
                  </div>
                )}
                <div
                  className="group-hover:opacity-100 cursor-pointer opacity-0 text-forgotPassword"
                  onClick={() => deleteComment()}
                >
                  <LfDeleteIcon className={"!w-5 !h-5"} />
                </div>
              </div>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[10px] text-darkGray cursor-pointer">
            <Typography variant="caption" onClick={handleReplyClicked}>
              Reply
            </Typography>
          </div>
          {replyClicked && (
            <ReplyForm
              loading={
                isProcessing?.id === ls?._id && isProcessing?.type === "reply"
                  ? true
                  : false
              }
              postSubmit={submitCommentReply}
              placeholder={"Write reply to comment."}
            />
          )}
          {/*  array */}
        </div>
      </div>
      <CommentReplies data={ls?.commentReplies} />
    </div>
  );
};

export default PostComment;
