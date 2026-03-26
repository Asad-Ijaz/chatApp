import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { cn } from "@/lib/utils";

const ModelBox = ({
  open,
  onClose,
  title,
  children,
  modelBoxContentClassName,
  titleClassName,
}: {
  open: boolean;
  onClose?: () => void;
  title: string;
  children: React.ReactNode;
  modelBoxContentClassName?: string;
  titleClassName?: string;
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className={cn(
          "max-h-[calc(100vh-110px)] h-auto flex flex-col p-0 overflow-hidden",
          modelBoxContentClassName
        )}
      >
        <div className="flex flex-col h-full max-h-[calc(100vh-120px)] overflow-hidden -mx-5">
          <DialogHeader className="shrink-0 px-5 pt-5 pb-4 border-b bg-background">
            <DialogTitle
              className={cn(
                "text-left 2xl:text-2xl text-xl font-acorn font-semibold text-black",
                titleClassName
              )}
              onClose={onClose}
            >
              {title}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-5 py-4 min-h-0 custom-scroll overflow-x-hidden">
            {children}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ModelBox;
