import React, { useState } from "react";
import PostComment from "./postComment";
// import { LfCommentIcon } from "@/components/icons";
import { Typography } from "@/components/shared/typography";

const CommentSection = ({ data, isLoading, isComment, setComment }: { data: any, isLoading: boolean, isComment: boolean, setComment: (e: boolean) => void }) => {
  return (
    <>
      <div className="flex flex-col gap-2 justify-between">
        <div
        //   onClick={() => setComment((e: any) => !e)}
        
          className="flex cursor-pointer justify-between items-center "
        >
          <div className="flex items-center gap-1">
            {/* <LfCommentIcon /> */}
            <Typography variant="TRegular14">Comment</Typography>
          </div>
          <div className="max-w-max">
            <Typography variant="TRegular14" className="text-[#616161]">
              {data?.length} comment
            </Typography>
          </div>
        </div>
        {isComment && (
          <div className="flex">
            <div className="flex flex-col gap-2  w-full">
              {isLoading
                ? [1].map((index) => <div key={index}></div>)
                : data.length > 0
                  ? data.map((item: any, index: number) => (
                      <PostComment ls={item} key={index} />
                    ))
                  : ""}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CommentSection;
