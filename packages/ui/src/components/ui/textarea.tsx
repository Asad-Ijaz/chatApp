import * as React from "react";
import { cn } from "@/lib/utils";
import { MLPCommentIcon, MLPUserIcon } from "../shared/icons";

interface TextareaWithSendProps extends React.ComponentProps<"textarea"> {
  onSend?: () => void;
  sendButtonText?: string | React.ReactNode;
  showSendButton?: boolean;
  showIcon?: boolean;
  icon?: React.ReactNode;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaWithSendProps>(
  (
    {
      className,
      onSend,
      sendButtonText = <MLPCommentIcon color="#000" />,
      showSendButton = false,
      showIcon = false,
      icon,
      ...props
    },
    ref
  ) => {
    if (showIcon) {
      return (
        <div className="relative w-full">
          <div className="relative p-4 rounded-[16px] border border-[#8D8D8B] bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
            {/* Icon positioned absolutely */}
            <div className="absolute left-4 top-4 w-7 h-7 rounded-full bg-black flex items-center justify-center flex-shrink-0 z-10">
              {icon || <MLPUserIcon className="2xl:size-3 size-3" />}
            </div>

            {/* Textarea with text-indent for first line only */}
            <textarea
              className={cn(
                "  w-full min-h-[80px] bg-transparent placeholder:text-[#8D8D8B]  font-ttCommons text-base   text-[#000]   !font-medium focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm resize-none pr-12",
                "first-line:pl-12 pt-[6px]  ",

                className
              )}
              style={{
                textIndent: "48px", // 48px indent for first line only
                paddingLeft: "0px", // No padding for subsequent lines
              }}
              ref={ref}
              {...props}
            />

            {/* Send button positioned absolutely */}
            {showSendButton && (
              <button
                onClick={onSend}
                className="absolute right-4 bottom-4 w-9 h-9 rounded-full flex items-center justify-center text-sm bg-primary hover:bg-primary/90"
              >
                {sendButtonText}
              </button>
            )}
          </div>
        </div>
      );
    }

    if (showSendButton) {
      return (
        <div className="relative w-full">
          <textarea
            className={cn(
              "flex min-h-[80px] w-full rounded-[16px] border border-[#8D8D8B] placeholder:text-[#8D8D8B] bg-background p-4 pr-20 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
              className
            )}
            ref={ref}
            {...props}
          />
          <button
            onClick={onSend}
            className="absolute bottom-2 w-9 h-9 right-2  rounded-full flex items-center justify-center   text-sm bg-primary "
          >
            {sendButtonText}
          </button>
        </div>
      );
    }

    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full  font-ttCommons    text-[#000]  rounded-[16px] font-medium border border-[#8D8D8B] placeholder:text-[#8D8D8B] bg-background p-4 text-base ring-offset-background   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
