import React, { useState } from "react";
import { Typography } from "./typography";
import { Textarea } from "../ui/textarea";
import { MLPCommentIconSmall } from "./icons";

const ChatBox = () => {
  const [comment, setComment] = useState("");

  const handleSend = () => {
    if (comment.trim()) {
      console.log("Sending comment:", comment);
      // Add your send logic here
      setComment(""); // Clear the textarea after sending
    }
  };

  return (
    <div>
      <div className="w-full h-full   mt-10 flex flex-col gap-5 ">
        <div className="flex items-center gap-1">
          <Typography variant="TSemibold18" className="text-black">
            Comment{" "}
          </Typography>
          <Typography variant="TRegular16" className="text-[#8D8D8B]">
            ( 3 )
          </Typography>
        </div>
        <Textarea
          className="w-full h-full    min-h-[116px] "
          placeholder="Write a short comment.."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          showIcon={true}
          showSendButton={true}
          onSend={handleSend}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[5px] ">
            <MLPCommentIconSmall />
            <Typography variant="TRegular14" className=" ">
              Comment
            </Typography>
          </div>
          <div>
            <Typography variant="TRegular14" className="text-[#616161]">
              1 Comment
            </Typography>
          </div>
        </div>
      </div>
      <hr className="w-full mt-4 border-t border-black/10" />
    </div>
  );
};

export default ChatBox;
