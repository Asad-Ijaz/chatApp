import ToastController from "@/controllers/toastController";
import { CALLBACK_STATUS } from "@/lib/const";
import { useCommunitySinglePage } from "@/lib/hooks/communityHooks";
import moment from "moment";
import Image from "next/legacy/image";
import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { LfCloseIcon } from "@/components/icons";
import ReplyForm from "./replyForm";
import { Typography } from "@repo/ui/components/ui/typography";
import { BUCKET_URL } from "@repo/ui/utils/const/app.consts";

const CommentReplies = ({ data }) => {
  const [isEditReply, setEditReply] = useState(null);

  const [isProcessing, setProcessing] = useState(null);
  const functionCallBack = {
    [CALLBACK_STATUS.LOADING]: (payload) => {
      // setProcessing(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (message, resetForm) => {
      setEditReply(null);
      setProcessing(null);
      resetForm && resetForm();
    },
    [CALLBACK_STATUS.ERROR]: (payload) => {
      ToastController.error(payload);
      setProcessing(null);
    },
  };
  const { handleUpdateCommentReply, handleDeleteCommentReply } =
    useCommunitySinglePage();
  const updateCommentReply = (d, resetForm) => {
    const payload = d;
    setProcessing({ id: isEditReply?._id, type: "edit" });
    handleUpdateCommentReply(payload, isEditReply?._id, (status, payload) =>
      functionCallBack[status](payload, resetForm)
    );
  };
  const deleteCommentReply = (id) => {
    setProcessing({ id: id, type: "delete" });
    handleDeleteCommentReply(id, (status, payload) =>
      functionCallBack[status](payload)
    );
  };
  const workspace = null;

  return (
    <div className="flex flex-col gap-2 py-2">
      <div className="pl-7 flex flex-col gap-2">
        {data?.map((cmt, index) => {
          const defaultImage = "/assets/images/image-placeholder.svg";
          const replyImg = !!cmt?.user
            ? cmt?.user?.profilePhoto?.sourceKey
              ? `${BUCKET_URL}/${cmt?.user?.profilePhoto?.sourceKey}`
              : defaultImage
            : !!cmt?.company
            ? cmt?.company?.profilePhoto?.sourceKey
              ? `${BUCKET_URL}/${cmt?.company?.profilePhoto?.sourceKey}`
              : defaultImage
            : "/assets/images/smallLogo.svg";

          const replyName =
            (!!cmt?.user && cmt?.user?.firstName) ||
            (!!cmt?.company && cmt?.company?.companyName) ||
            "Admin";
          const desc =
            (!!cmt?.user && `@${cmt?.user?.username}`) ||
            (!!cmt?.company && cmt?.company?.tagline);
          return (
            <div key={index}>
              {isEditReply?._id !== cmt?._id ? (
                <div className="flex gap-2 w-full items-start">
                  <div className="flex items-center justify-center min-w-[24px] w-[24px] h-[24px] rounded-full relative">
                    <Image
                      src={replyImg}
                      alt="Profile Image"
                      width={24}
                      height={24}
                      className="rounded-full z-[1] relative w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col w-full">
                    <div className="flex justify-between max-w-max items-center gap-1">
                      <Typography variant="caption" weight="medium">
                        {replyName}
                      </Typography>
                        <Typography variant="captionXS" color="darkestGray" className="mt-[1px]">
                          • {moment(cmt?.createdAt).fromNow()}
                        </Typography>
                    </div>
                    <div>
                      <Typography variant="caption" color="darkGray">
                        {desc}
                      </Typography>
                    </div>
                    <div className="flex p-[10px] bg-[#f4f4f4] mt-[2px] border-[#e9e9e9] rounded-tl-[2px] rounded-tr-[8px] rounded-b-[8px] max-w-max">
                      <Typography variant="caption" >
                        {cmt?.content}
                      </Typography>
                    </div>
                    {isProcessing?.id === cmt?._id &&
                    isProcessing?.type === "delete" ? (
                      <AiOutlineLoading3Quarters className="mt-1 animate-spin text-[10px]" />
                    ) : (
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-darkGray cursor-pointer">
                        <Typography variant="caption" onClick={() => setEditReply(cmt)}>Edit</Typography>
                        <Typography variant="caption" onClick={() => deleteCommentReply(cmt?._id)}>
                          Delete
                        </Typography>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <ReplyForm
                    loading={
                      isProcessing?.id === cmt?._id &&
                      isProcessing?.type === "edit"
                    }
                    postSubmit={updateCommentReply}
                    placeholder={"Write reply to comment."}
                    initialValues={isEditReply}
                  />
                  <div onClick={() => setEditReply(null)}>
                    <LfCloseIcon className="absolute z-[1] text-xs cursor-pointer text-forgotPassword flex items-center justify-center -top-2 -right-2 w-5 h-5 rounded-full bg-white border border-lightGray p-1" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <hr />
    </div>
  );
};
export default CommentReplies;
