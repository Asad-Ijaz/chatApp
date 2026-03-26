"use client";
import { useRouter } from "nextjs-toploader/app";
import StripeController from "../../controllers/stripeController";
import ToastController from "../../controllers/toastController";
import { getBaseUrl } from "../../lib/utils/redirectUtils";

export const useSubscriptionHandler = () => {
  const router = useRouter();

  const handleManageSubscription = async () => {
    try {
      // Get the base URL for redirect after managing subscription
      const baseUrl = getBaseUrl();

      const res: any = await StripeController.manageSubscription({
        redirectUrl: baseUrl, // Pass the base URL for post-subscription redirect
      });

      if (res?.data?.url) {
        router.push(res?.data?.url);
      }
    } catch (error) {
      console.log(error, "error in manage subscription");
      ToastController.error("Failed to manage subscription.");
    }
  };

  return { handleManageSubscription };
};
