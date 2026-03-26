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

const breadCrumbOptions = [
  {
    label: "Dashboard",
    href: "/dashboard",
  },
  {
    label: "Ongoing Exams",
    href: "/ongoing-exams",
  },
];
export const OngoingExamsView = () => {
  const router = useRouter();
  const { ongoingExams, isLoading: ongoingSessionsLoading } =
    useDashboardOngoingSesstions({});
  const { handleManageSubscription } = useSubscriptionHandler();
  const { isSubscriptionActive } = useACL();
  return (
    <>
      <DetailPageNavbar
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        title={`Ongoing Exams`}
        options={breadCrumbOptions}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
      {ongoingSessionsLoading ? (
        <>
          <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
            <div className="grid w-full  md:grid-cols-2 grid-cols-1 xl:grid-cols-[repeat(auto-fill,minmax(513px,1fr))]    gap-4  2xl:gap-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <TestCardSkelton key={index} />
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="2xl:px-[50px]   px-4 sm:px-[30px] pb-20 w-full  ">
          <div className="flex flex-col w-full  2xl:gap-5 gap-4 ">
            {ongoingExams?.length > 0 ? (
              <div className="grid w-full  md:grid-cols-2 grid-cols-1 xl:grid-cols-[repeat(auto-fill,minmax(513px,1fr))]    gap-4  2xl:gap-5">
                {ongoingExams?.map((item: any, index: number) => {
                  return (
                    <TestCard
                      key={index}
                      data={item}
                      onClick={(_id: string, slug: string, name: string) => {
                        router.push(`/exams/${_id}?slug=${slug}&name=${name}`);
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
                  No Ongoing Exams Found
                </Typography>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
