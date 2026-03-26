"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Typography } from "@repo/ui/components/shared/typography";
import {
  MLPCheckIcon,
  MLPCrashCourseIcon,
  MLPPopularChoiceIcon,
  MLPTablerTagIcon,
} from "@repo/ui/components/shared/icons";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { CALLBACK_STATUS } from "../../lib/const";
import StripeController from "../../controllers/stripeController";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { Convert } from "easy-currencies";
import { Skeleton } from "@/components/ui/skeleton";
import {
  setSubscriptionRedirect,
  getBaseUrl,
} from "../../lib/utils/redirectUtils";
import { useACL } from "../../lib/hooks/useACL";
import { CheckCircle2 } from "lucide-react";

interface SubscriptionPricingPlanCardProps {
  id: number;
  title: string;
  price: string;
  duration: string;
  features: string[];
  callToAction: string;
  isPopular?: boolean;
  popularLabel?: string;
  planType: string;
  user: any;
}

const SubscriptionPricingPlanCard = ({
  id,
  product,
  unit_amount,
  planType,
  recurring,
  user,
}: any) => {
  const [selectedCurrency, setSelectedCurrency] = useState<string>("GBP");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [convertedPrice, setConvertedPrice] = useState<number>(0);
  const [convertedPricePerMonth, setConvertedPricePerMonth] =
    useState<number>(0);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const router = useRouter();
  const { subscription, isSubscriptionActive } = useACL();

  // Extract recurring interval count from plan's recurring data
  const recurringIntervalCount = recurring?.interval_count || 1;

  // Check if this plan is the user's current active plan
  const isActivePlan = useMemo(() => {
    if (!isSubscriptionActive || !subscription) {
      return false;
    }

    // Get current subscription price ID (most accurate way to match)
    const currentPriceId =
      subscription?.plan?.id ||
      subscription?.items?.data?.[0]?.price?.id ||
      subscription?.items?.data?.[0]?.plan?.id;

    // The `id` prop is the Stripe price ID - compare directly
    if (currentPriceId && id && String(currentPriceId) === String(id)) {
      return true;
    }

    // Fallback: Compare by interval_count if price IDs aren't available
    // This handles cases where price ID might not be in the expected format
    if (!currentPriceId || !id) {
      const currentIntervalCount = subscription?.plan?.interval_count;
      if (
        currentIntervalCount &&
        currentIntervalCount === recurringIntervalCount
      ) {
        return true;
      }
    }

    return false;
  }, [subscription, isSubscriptionActive, recurringIntervalCount, id]);

  const getCurrencySymbol = (currency: string) => {
    const symbols: Record<string, string> = {
      GBP: "£",
      USD: "$",
      EUR: "€",
    };
    return symbols[currency] || currency;
  };

  // Base currency is GBP (as mentioned by user)
  const baseCurrency = "GBP";

  // Convert price using easy-currencies library
  const convertPrice = useCallback(
    async (
      priceInCents: number,
      fromCurrency: string,
      toCurrency: string
    ): Promise<number> => {
      if (fromCurrency === toCurrency) {
        return priceInCents / 100;
      }

      try {
        const priceInBaseCurrency = priceInCents / 100;
        const convertedValue = await Convert(priceInBaseCurrency)
          .from(fromCurrency)
          .to(toCurrency);
        return convertedValue;
      } catch (error) {
        console.error("Currency conversion error:", error);
        // Fallback to original price if conversion fails
        return priceInCents / 100;
      }
    },
    []
  );

  // Update converted price when currency or unit_amount changes
  useEffect(() => {
    const updateConvertedPrice = async () => {
      if (!unit_amount) {
        setConvertedPrice(0);
        setConvertedPricePerMonth(0);
        return;
      }

      setIsConverting(true);
      try {
        const converted = await convertPrice(
          unit_amount,
          baseCurrency,
          selectedCurrency
        );
        setConvertedPrice(converted);

        // Calculate price per month
        const pricePerMonth = converted / recurringIntervalCount;
        setConvertedPricePerMonth(pricePerMonth);
      } catch (error) {
        console.error("Error converting price:", error);
        const fallbackPrice = unit_amount / 100;
        setConvertedPrice(fallbackPrice);
        setConvertedPricePerMonth(fallbackPrice / recurringIntervalCount);
      } finally {
        setIsConverting(false);
      }
    };

    updateConvertedPrice();
  }, [selectedCurrency, unit_amount, convertPrice, recurringIntervalCount]);

  // Format price with 2 decimal places
  const formatPrice = (price: number): string => {
    return price.toFixed(2);
  };

  const purchasePlan = async (payload: any) => {
    // Check if user is logged in
    if (!user) {
      // Store redirect to pricing page and selected plan ID
      // After login, user will be redirected back to complete the purchase
      setSubscriptionRedirect("/#pricing", payload);

      // Redirect to sign-in if user is not logged in
      router.push("/sign-in");
      return;
    }

    // If user has an active subscription and clicks on a different plan,
    // route them to manage subscription portal instead of creating checkout
    if (isSubscriptionActive && subscription && !isActivePlan) {
      try {
        setIsLoading(true);
        // Get the base URL for redirect after managing subscription
        const baseUrl = getBaseUrl();

        const res: any = await StripeController.manageSubscription({
          redirectUrl: baseUrl, // Pass the base URL for post-subscription redirect
        });
        console.log(res, "manageSubscription");
        if (res?.data?.url) {
          router.push(res?.data?.url);
        } else {
          toast.error(
            "Failed to open subscription management. Please try again."
          );
        }
      } catch (error: any) {
        console.log("@Error in manage subscription", error);
        toast.error(
          error?.message || "Failed to manage subscription. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // User is logged in and either has no subscription or is purchasing a new plan
    // Proceed with purchase flow
    try {
      setIsLoading(true);

      // Get the redirect URL (current origin + dashboard)
      const baseUrl = getBaseUrl();

      const res: any = await StripeController.createCheckoutSession({
        priceId: payload,
        redirectUrl: baseUrl,
      });
      console.log(res, "purchasePlan");
      router.push(res?.data?.url);
    } catch (error: any) {
      console.log("@Error", error);
      toast.error(
        error?.message || "Failed to start checkout. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };
  console.log(user, "user in subscription pricing plan card");
  return (
    <div className="relative min-h-full h-full w-full flex items-stretch  ">
      <div
        className={`rounded-[24px] gap-4 px-5 2xl:py-[30px] md:py-6 py-5 h-full w-full flex flex-col  
          ${product?.metadata?.planType === "Free" ? "bg-card" : product?.metadata?.planType === "Premium" ? "bg-primary" : "bg-accent3"}`}
      >
        <div className="flex 2xl:items-start flex-row   justify-between  gap-1">
          <Typography
            variant="TSemibold24"
            className=" !font-acorn text-blackText    !max-w-max     "
          >
            {product?.name}
          </Typography>
          <div className="flex items-center gap-1 self-start flex-wrap">
            {/* Active Plan Badge */}
            {isActivePlan && (
              <div className="bg-green-500 min-w-max px-[10px] py-1 rounded-[18px] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                <Typography
                  variant="TSemibold14"
                  className="2xl:text-sm text-xs text-white"
                >
                  Current Plan
                </Typography>
              </div>
            )}
            {/* Popular Badge */}
            {product?.metadata?.isPopular && !isActivePlan && (
              <div className="bg-accent4 min-w-max  px-[10px]  py-1 rounded-[18px] flex items-center gap-1">
                {product?.metadata?.popularLabel === "Popular Choice" ? (
                  <MLPPopularChoiceIcon />
                ) : product?.metadata?.popularLabel === "Best Value" ? (
                  <MLPTablerTagIcon className="" />
                ) : (
                  <MLPCrashCourseIcon />
                )}
                <Typography
                  variant="TSemibold14"
                  className="2xl:text-sm text-xs"
                >
                  {product?.metadata?.popularLabel}
                </Typography>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-[5px] ">
          <div className="flex items-center justify-between">
            <Typography variant="TBold36" className="text-black !font-acorn">
              {isConverting ? (
                <Skeleton className="w-20 h-6 rounded-[18px]  " />
              ) : (
                <>
                  {getCurrencySymbol(selectedCurrency)}
                  {formatPrice(convertedPrice)}
                </>
              )}
            </Typography>
            <Select
              value={selectedCurrency}
              onValueChange={setSelectedCurrency}
            >
              <SelectTrigger
                className={` w-20   !text-left ${product?.metadata?.planType === "Free" ? "bg-card" : product?.metadata?.planType === "Premium" ? "bg-primary" : "bg-accent3"}`}
              >
                <SelectValue placeholder="Currency" className=" " />
              </SelectTrigger>
              <SelectContent className="  ">
                <SelectItem value="GBP" className="!py-[2px]">
                  GBP
                </SelectItem>
                <SelectItem value="USD" className="!py-[2px]">
                  USD
                </SelectItem>
                <SelectItem value="EUR" className="!py-[2px]">
                  EUR
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Typography variant="TSemibold16" className="text-darkGrey  ">
            {isConverting ? (
              <Skeleton className="w-20 h-5 rounded-[18px]  " />
            ) : (
              <>
                {getCurrencySymbol(selectedCurrency)}
                {formatPrice(convertedPricePerMonth)}/month
              </>
            )}
          </Typography>
        </div>
        <div className="flex flex-col gap-2 flex-grow">
          {product?.metadata?.features?.map((feature: any, index: number) => (
            <div
              // key={index}
              className="flex items-start gap-[6px] 2xl:gap-[10px]"
            >
              <MLPCheckIcon />
              <Typography variant="TRegular16" className=" text-blackText">
                {feature}
              </Typography>
            </div>
          ))}
        </div>
        <Button
          className=" mt-[14px]"
          onClick={() => purchasePlan(id)}
          loading={isLoading}
          disabled={isLoading || isActivePlan}
        >
          Get Started
        </Button>
      </div>
    </div>
  );
};

export default SubscriptionPricingPlanCard;
