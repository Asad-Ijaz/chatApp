"use client";
import React, { useState } from "react";
import DashboardNavbarV1 from "../../../../../../packages/ui/src/components/shared/dashboardLayout/dashboardNavbarV1";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useSubscriptionHandler } from "../../../components/shared/subscriptionHandler";
import { useAuth } from "../../../lib/hooks/authHook";
import { useACL } from "../../../lib/hooks/useACL";
import StartTourButton from "../../../components/shared/tour/StartTourButton";
import { Typography } from "@/components/shared/typography";
import { MLPUserIcon } from "@repo/ui/components/shared/icons";
import { formatDate } from "@repo/ui/lib/helperFunction";
import { Button } from "@/components/ui/button";
import StripeController from "../../../controllers/stripeController";
import { useRouter } from "nextjs-toploader/app";
import ToastController from "../../../controllers/toastController";
import ConfirmationModal from "@repo/ui/components/shared/confirmationModal";

const MyProfileView = () => {
  const { user, handleSyncProfile } = useAuth();
  const {
    subscription,
    userSubscription,
    currentPlanName,
    isSubscriptionActive,
  } = useACL();
  const router = useRouter();
  const { handleManageSubscription } = useSubscriptionHandler();
  const [processing, setProcessing] = useState(false);
  const [cancelModal, setCancelModal] = useState({
    isOpen: false,
  });

  const handleOpenCancelModal = () => {
    setCancelModal({ isOpen: true });
  };

  const handleCloseCancelModal = () => {
    setCancelModal({ isOpen: false });
  };

  const handleConfirmCancelAutoRenewal = async () => {
    try {
      setProcessing(true);
      const res: any = await StripeController.cancelAutoRenewal({});

      if (res?.message) {
        ToastController.success(res.message);
        handleCloseCancelModal();
        // Sync profile to update subscription status
        handleSyncProfile();
      } else {
        ToastController.error("Failed to cancel auto-renewal.");
      }
    } catch (error: any) {
      console.error("Error cancelling auto-renewal:", error);
      ToastController.error(error?.message || "Failed to cancel auto-renewal.");
    } finally {
      setProcessing(false);
    }
  };

  const formatSubscriptionDate = (timestamp?: number) => {
    if (!timestamp) return "N/A";
    return formatDate(new Date(timestamp * 1000), "long");
  };

  const getPlanDisplayName = () => {
    if (!subscription) return "N/A";
    // Use currentPlanName from useACL if available
    if (currentPlanName && currentPlanName !== "Free") {
      return currentPlanName;
    }
    // Fallback: try to get from subscription plan
    const intervalCount = subscription?.plan?.interval_count;
    if (intervalCount === 4) return "4 Months";
    if (intervalCount === 6) return "6 Months";
    if (intervalCount === 12) return "12 Months";
    return subscription?.planName || "N/A";
  };

  return (
    <>
      <DashboardNavbarV1
        title="My Profile"
        onSignOut={signoutHandler().handleSignOut}
        onManageSubscription={handleManageSubscription}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={true}
        renderTourButton={<StartTourButton />}
      />

      <div
        className="flex flex-col 2xl:gap-10 lg:gap-8 gap-6 2xl:px-[50px] md:px-[30px] px-4 pb-10"
        data-tour-id="profile-view"
      >
        <div
          className="bg-card rounded-[16px] p-6 2xl:p-8 shadow-sm"
          data-tour-id="profile-account-info"
        >
          <Typography
            variant="TSemibold24"
            className="!text-xl !font-acorn mb-6"
          >
            Account Information
          </Typography>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2 p-4 bg-[#FBF4E6] rounded-[12px]">
              <Typography variant="TMedium14" className="text-[#616161]">
                Full Name
              </Typography>
              <Typography variant="TMedium16" className="!font-acorn">
                {user?.fullName || user?.name || "N/A"}
              </Typography>
            </div>
            <div className="flex flex-col gap-2 p-4 bg-[#FBF4E6] rounded-[12px]">
              <Typography variant="TMedium14" className="text-[#616161]">
                Email Address
              </Typography>
              <Typography variant="TMedium16" className="!font-acorn">
                {user?.email || "N/A"}
              </Typography>
            </div>
            <div className="flex flex-col gap-2 p-4 bg-[#FBF4E6] rounded-[12px] col-span-2">
              <Typography variant="TMedium14" className="text-[#616161]">
                Institution
              </Typography>
              <Typography variant="TMedium16" className="!font-acorn">
                {user?.institution || "-"}
              </Typography>
            </div>
          </div>
        </div>
        {/* Subscription Details Card */}
        {userSubscription && subscription ? (
          <div
            className="bg-card rounded-[16px] p-6 2xl:p-8 shadow-sm"
            data-tour-id="profile-subscription"
          >
            <div className="flex items-center justify-between mb-6">
              <Typography
                variant="TSemibold24"
                className="!text-xl !font-acorn"
              >
                Subscription Details
              </Typography>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2 p-4 bg-[#FBF4E6] rounded-[12px]">
                <Typography variant="TMedium14" className="text-[#616161]">
                  Plan Name
                </Typography>
                <Typography
                  variant="TSemibold24"
                  className="!font-acorn !text-lg"
                >
                  {getPlanDisplayName()}
                </Typography>
              </div>
              <div className="flex flex-col gap-2 p-4 bg-[#FBF4E6] rounded-[12px]">
                <Typography variant="TMedium14" className="text-[#616161]">
                  Status
                </Typography>
                <Typography
                  variant="TSemibold24"
                  className="!font-acorn !text-lg"
                >
                  Active
                </Typography>
              </div>
              {subscription?.current_period_start && (
                <div className="flex flex-col gap-2 p-4 bg-[#FBF4E6] rounded-[12px]">
                  <Typography variant="TMedium14" className="text-[#616161]">
                    Current Period Start
                  </Typography>
                  <Typography variant="TMedium16" className="!font-acorn">
                    {formatSubscriptionDate(subscription?.current_period_start)}
                  </Typography>
                </div>
              )}
              {subscription?.current_period_end && (
                <div className="flex flex-col gap-2 p-4 bg-[#FBF4E6] rounded-[12px]">
                  <Typography variant="TMedium14" className="text-[#616161]">
                    Current Period End
                  </Typography>
                  <Typography variant="TMedium16" className="!font-acorn">
                    {formatSubscriptionDate(subscription?.current_period_end)}
                  </Typography>
                </div>
              )}
            </div>
            <div className="mt-6">
              <Typography variant="TMedium14" className="text-[#616161]">
                {subscription?.cancel_at_period_end ? (
                  `Auto-renewal is turned off. You have full access until your current plan expires on ${formatSubscriptionDate(subscription?.current_period_end || 0)} You will not be charged again.`
                ) : (
                  <>
                    {`Your subscription is active and will automatically renew on  ${formatSubscriptionDate(subscription?.current_period_end || 0)} To stop future charges, you can `}
                    <span className="font-bold text-black">
                      "Cancel Auto Renewal"
                    </span>
                    {` at any time.`}
                  </>
                )}
              </Typography>
            </div>
            <div className="mt-6   flex gap-3 justify-end max-w-max w-full ml-auto border-t border-gray-200 ">
              <Button
                onClick={handleManageSubscription}
                className="!font-acorn"
                variant="default"
              >
                Manage Subscription
              </Button>
              {!subscription?.cancel_at_period_end && (
                <Button
                  onClick={handleOpenCancelModal}
                  className="!font-acorn"
                  variant="default"
                >
                  Cancel Auto Renewal
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-card rounded-[16px] p-6 2xl:p-8 text-center shadow-sm">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#EEE7DA] flex items-center justify-center">
                <MLPUserIcon color="#616161" className="w-10 h-10" />
              </div>
              <Typography
                variant="TSemibold24"
                className="!text-xl !font-acorn mb-2"
              >
                No Active Subscription
              </Typography>
              <Typography variant="TMedium16" className="text-[#616161] mb-6">
                Upgrade to unlock all features and get the most out of your
                learning experience.
              </Typography>
              <Button
                onClick={() => router.push("/#pricing")}
                className="!font-acorn"
                variant="default"
              >
                View Pricing Plans
              </Button>
            </div>
          </div>
        )}

        {/* Account Information Card */}
      </div>

      {/* Cancel Auto Renewal Confirmation Modal */}
      <ConfirmationModal
        isOpen={cancelModal.isOpen}
        onClose={handleCloseCancelModal}
        title="Cancel Auto Renewal"
        text="Are you sure you want to cancel auto-renewal? Your subscription will remain active until the end of the current period."
        buttonText="Confirm"
        onDelete={handleConfirmCancelAutoRenewal}
        loading={processing}
      />
    </>
  );
};

export default MyProfileView;
