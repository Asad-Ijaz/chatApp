"use client";
import TestCard from "@/components/shared/testCard";
import { Typography } from "@/components/shared/typography";
import { useDashboardOngoingSesstions } from "../../../lib/hooks/useDashboard";
import TestCardSkelton from "../../../components/shared/skeletons/testCardSkelton";
import DetailPageNavbar from "@/components/shared/dashboardLayout/detailPageNavbar";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useACL } from "../../../lib/hooks/useACL";
import { useRouter } from "nextjs-toploader/app";
import ToastController from "../../../controllers/toastController";
import { useTests } from "../../../lib/hooks/useTests";
import { CALLBACK_STATUS } from "../../../lib/const";
import { useState, useCallback, useMemo } from "react";

const breadCrumbOptions = [
  {
    label: "Dashboard",
    href: "/",
  },
  {
    label: "Ongoing Tests",
    href: "/ongoing-tests",
  },
];
export const OngoingTestsView = () => {
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
  const {
    ongoingTests,
    isLoading: ongoingSessionsLoading,
    deleteTestHandler,
  } = useDashboardOngoingSesstions({});
  const [loading, setLoading] = useState(false);
  const functionCallBack: Record<string, (payload?: any) => void> = {
    [CALLBACK_STATUS.LOADING]: (payload: any) => {
      setLoading(payload);
    },
    [CALLBACK_STATUS.SUCCESS]: (data: any) => {
      console.log("data", data);
      ToastController.success("Test remove successfully.");
    },
    [CALLBACK_STATUS.ERROR]: (payload: any) => {
      ToastController.error(payload);
    },
  };

  const deleteTest = (id: string) => {
    deleteTestHandler(id, (status: string, data?: any) => {
      const callback = functionCallBack[status];
      callback && callback(data);
    });
  };

  return (
    <>
      <DetailPageNavbar
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        title={`Ongoing Tests`}
        options={breadCrumbOptions}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
      {ongoingSessionsLoading ? (
        <div className="2xl:px-[50px]   px-4 sm:px-[30px] pb-20 w-full  ">
          <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
            <div className="grid w-full  md:grid-cols-2 grid-cols-1 2xl:grid-cols-[repeat(auto-fill,minmax(513px,1fr))]    gap-4  2xl:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TestCardSkelton key={index} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="  2xl:px-[50px]   px-4 sm:px-[30px] pb-20 w-full  ">
          <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
            {ongoingTests?.length > 0 ? (
              <div className="grid w-full  md:grid-cols-2 grid-cols-1 2xl:grid-cols-[repeat(auto-fill,minmax(513px,1fr))]  gap-4  2xl:gap-5">
                {ongoingTests?.map((item: any, index: number) => {
                  return (
                    <TestCard
                      key={index}
                      data={item}
                      isTest={true}
                      threeDots={true}
                      onRemove={deleteTest}
                      onClick={(_id: string, slug: string, name: string) => {
                        router.push(`/tests/${_id}?slug=${slug}&name=${name}`);
                      }}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center min-h-[400px]">
                <Typography
                  variant="TMedium16"
                  className="text-darkGrey !font-acorn"
                >
                  No Ongoing Tests Found
                </Typography>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
