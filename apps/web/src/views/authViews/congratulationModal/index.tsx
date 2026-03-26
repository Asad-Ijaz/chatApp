import { Button } from "@/components/ui/button";
import React from "react";
import AuthViewsHeading from "../../../components/shared/authViewsHeading";
import Image from "next/image";
import { MLPAllDoneIcon } from "@/components/shared/icons";
import ModelBox from "@/components/shared/modelBox";
import { useRouter } from "nextjs-toploader/app";

const CongratulationModal = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const router = useRouter();
  return (
    <div>
      {" "}
      <ModelBox open={open} title="">
        <div className="flex flex-col items-center justify-center w-full 2xl:gap-10 gap-6">
          <div className="flex flex-col items-center justify-center w-full 2xl:gap-10 gap-6">
            <div>
              <MLPAllDoneIcon />
            </div>
            <AuthViewsHeading
              title="All Done"
              description="Your password has been reset. "
            />
            <Button onClick={() => router.push("/sign-in")} className="w-full">
              Confirm
            </Button>
          </div>
        </div>
      </ModelBox>
    </div>
  );
};

export default CongratulationModal;
