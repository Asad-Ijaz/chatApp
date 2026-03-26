"use client";
import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Hero from "./hero";
import WhatWeOffer from "./whatWeOffer";
import LearnWithUs from "./learnWithUs";
import Footer from "../../components/layout/footer";
import { Navbar } from "../../components/layout/navbar";
import SubscriptionPricingPlanSwiper from "./suscriptionPricingPlanSwiper";
import { Typography } from "@/components/shared/typography";
import ComingSoog from "./comingSoog";
import FAQ from "./faq";
import StripeController from "../../controllers/stripeController";
import { useAuth } from "../../lib/hooks/authHook";
import { useExamDate } from "../../lib/hooks/useDashboard";
import { useHashScroll, scrollToSection } from "../../lib/utils/scrollUtils";
import YouTubeVideo from "@/components/shared/youtubeVideo";
import Testimonial from "./testimonial";
import GB from "country-flag-icons/react/3x2/GB";
import HK from "country-flag-icons/react/3x2/HK";
import IN from "country-flag-icons/react/3x2/IN";
import MY from "country-flag-icons/react/3x2/MY";
import EG from "country-flag-icons/react/3x2/EG";
import KW from "country-flag-icons/react/3x2/KW";
import SG from "country-flag-icons/react/3x2/SG";
import AE from "country-flag-icons/react/3x2/AE";
import SA from "country-flag-icons/react/3x2/SA";
import ExamCountdownTimer from "../../components/shared/examCountdownTimer";
import ExamCountdownSkeleton from "../../components/shared/skeletons/examCountdownSkeleton";

const videoUrl = "https://www.youtube.com/watch?v=w6pgCvi39rU";
const OnBoardingView = () => {
  const [pricingPlans, setPricingPlans] = useState<any>(null);
  const { examDate, isLoading: isExamLoading } = useExamDate();
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  useEffect(() => {
    const fetchPricingPlans = async () => {
      try {
        setIsLoading(true);
        const res: any = await StripeController.getStripePricingPlans();
        setPricingPlans(res?.data);
      } catch (error) {
        console.log("@Error", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPricingPlans();
  }, []);

  // Handle scroll to pricing section when hash is present
  useEffect(() => {
    // Only run when on home page and hash is present
    if (pathname !== "/") {
      return;
    }

    const hash = window?.location?.hash?.slice(1);
    if (hash === "pricing") {
      scrollToSection("pricing", {
        offsetTop: 130,
        maxAttempts: 30,
      });
    } else if (hash === "learning-strategies") {
      scrollToSection("learning-strategies", {
        offsetTop: 130,
        maxAttempts: 30,
      });
    }
  }, [pathname, isLoading, pricingPlans]);

  // // Listen for hash changes (when already on the page)
  useEffect(() => {
    const handleHashChange = () => {
      if (pathname !== "/") return;

      const hash = window?.location?.hash?.slice(1);
      if (hash === "pricing") {
        setTimeout(() => {
          scrollToSection("pricing", {
            offsetTop: 130,
          });
        }, 100);
      } else if (hash === "learning-strategies") {
        setTimeout(() => {
          scrollToSection("learning-strategies", {
            offsetTop: 130,
          });
        }, 100);
      }
    };

    window?.addEventListener("hashchange", handleHashChange);
    return () => window?.removeEventListener("hashchange", handleHashChange);
  }, [pathname]);

  // Scroll spy: Add/remove hash based on pricing section visibility
  useEffect(() => {
    if (pathname !== "/") return;

    let isUserNavigating = false;
    let navigationTimeout: NodeJS.Timeout;
    let lastScrollTime = 0;

    // Track when user navigates to hash (clicking pricing link)
    const handleHashChange = () => {
      if (window?.location?.hash === "#pricing") {
        isUserNavigating = true;
        clearTimeout(navigationTimeout);
        navigationTimeout = setTimeout(() => {
          isUserNavigating = false;
        }, 500); // Allow hash to stay for 0.5 seconds after navigation
      }
    };

    window?.addEventListener("hashchange", handleHashChange);

    const pricingElement = document?.getElementById("pricing");
    if (!pricingElement) {
      window?.removeEventListener("hashchange", handleHashChange);
      return;
    }

    // Track user scroll vs programmatic scroll
    const handleScroll = () => {
      lastScrollTime = Date.now();
    };
    window?.addEventListener("scroll", handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        const currentHash = window?.location?.hash;
        const timeSinceScroll = Date.now() - lastScrollTime;

        // Only prevent adding hash during navigation, but allow removal
        if (isUserNavigating && entry.isIntersecting && timeSinceScroll < 500) {
          return;
        }

        if (entry.isIntersecting) {
          // Pricing section is in view, add hash if not already present
          if (currentHash !== "#pricing") {
            window?.history?.replaceState(
              null,
              "",
              window?.location?.pathname + "#pricing"
            );
          }
        } else {
          // Pricing section is out of view, remove hash immediately
          if (currentHash === "#pricing") {
            window?.history?.replaceState(null, "", window?.location?.pathname);
          }
        }
      },
      {
        threshold: 0.2, // Trigger when 20% of section is visible
        rootMargin: "-150px 0px -100px 0px", // Account for navbar, small bottom margin to trigger removal earlier
      }
    );

    observer.observe(pricingElement);

    return () => {
      observer.disconnect();
      window?.removeEventListener("hashchange", handleHashChange);
      window?.removeEventListener("scroll", handleScroll);
      clearTimeout(navigationTimeout);
    };
  }, [pathname, isLoading, pricingPlans]);
  const subscriptionPricingPlanData = [
    {
      id: 1,
      title: "4 months subscription",
      planType: "Gold",
      price: "75",
      duration: "£18/month",
      features: [
        "Access to All Flashcards",
        "Learn by Tumour Site",
        "Access to Exam mode",
      ],
      callToAction: "Get Started Now",
      isPopular: true,
      popularLabel: "Best Value",
    },
    {
      id: 2,
      title: "6 month subscription",
      planType: "Premium",
      price: "90",
      duration: "£15/month",
      features: [
        "Access to All Flashcards",
        "Learn by Tumour Site",
        "Access to Exam mode",
        "Access to Create your own Tests",
      ],
      callToAction: "Get Started Now",
      isPopular: true,
      popularLabel: "Popular Choice",
    },
    {
      id: 3,
      title: "12 month subscription",
      planType: "Free",
      price: "145",
      duration: "£12/month",
      features: [
        "Access to All Flashcards",
        "Learn by Tumour Site",
        "Access to Exam mode",
        "Access to Create your own Tests",
      ],
      callToAction: "Get Started Now",
      isPopular: true,
      popularLabel: "Crash Course  ",
    },
  ];
  console.log(pricingPlans, "what is pricingPlans");
  const mergedPricingPlans = useMemo(() => {
    if (!pricingPlans || !Array.isArray(pricingPlans)) return [];

    return pricingPlans?.map((plan: any, index: number) => {
      console.log(plan, "what is plan");
      const localPlan = subscriptionPricingPlanData[index];
      const featuresString = plan?.product?.metadata?.features || "";
      const featuresArray =
        featuresString &&
        featuresString.split(",").map((feature: string) => feature.trim());
      const price = plan?.unit_amount && plan.unit_amount.toString();
      const title = plan?.product?.name;
      const planType = localPlan?.planType;

      return {
        ...plan,
        product: {
          ...plan.product,
          metadata: {
            ...plan.product?.metadata,
            features: featuresArray,
            title: title,
            planType: planType,
            price: price,
            callToAction: localPlan?.callToAction || "Get Started Now",
            isPopular: localPlan?.isPopular || false,
            popularLabel: localPlan?.popularLabel || "",
          },
        },
      };
    });
  }, [pricingPlans]);
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    // Force scroll to top on hard refresh
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar />
      <div className="flex flex-col gap-[85px] 2xl:gap-[160px]  bg-[#FBF4E6] ">
        <Hero />
        <div className="container">
          <div className="max-w-4xl mx-auto w-full px-4">
            {isExamLoading ? (
              <ExamCountdownSkeleton />
            ) : (
              examDate && (
                <div className="bg-card rounded-[24px] p-6 md:p-8 lg:p-10 shadow-sm border border-black/5">
                  <ExamCountdownTimer
                    examDate={new Date(examDate)}
                    examName="FRCR2A"
                  />
                </div>
              )
            )}
          </div>
        </div>
        <WhatWeOffer />
        {videoUrl && (
          <div className="w-full 2xl:px-[50px] px-[30px]  ">
            <div className="container">
              <div className="flex flex-col gap-5 lg:mb-[50px] md:mb-[30px] mb-10 text-center">
                <Typography
                  variant="TSemibold40"
                  className="!text-black text-center !font-acorn"
                >
                  How it works
                </Typography>
                <Typography
                  variant="TRegular24"
                  className="text-grey text-center !font-ttCommons"
                >
                  Watch our video to see how our platform works
                </Typography>
              </div>
              <div className="max-w-5xl mx-auto">
                <YouTubeVideo
                  videoUrl={videoUrl}
                  title="Platform Overview Video"
                  className="w-full"
                />
              </div>
            </div>
          </div>
        )}
        <Testimonial />
        <div className="container ">
          <div className="rounded-[24px] min-h-[94px] flex items-center justify-center w-full mx-auto   max-w-[824px]  2xl:px-9 px-8 py-5 bg-accent4">
            <Typography
              variant="TSemibold40"
              className="text-center 2xl:text-[40px] sm:!leading-[48px]    md:text-2xl sm:text-lg text-base font-acorn text-[#111111] flex items-center justify-center flex-wrap gap-2"
            >
              <span>
                Join 150+ oncology residents around the world in learning.
              </span>
              <span className="inline-flex items-center gap-2">
                <GB className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <HK className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <IN className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <MY className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <EG className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <KW className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <SG className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <AE className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
                <SA className="w-6 h-6 md:w-8 md:h-8 rounded-[6px]" />
              </span>
            </Typography>
          </div>
        </div>

        <div id="pricing" className="scroll-mt-[130px]">
          <SubscriptionPricingPlanSwiper
            pricingPlans={mergedPricingPlans}
            isLoading={isLoading}
            user={user}
          />
        </div>

        <FAQ />
        {/* <ComingSoog /> */}
        <LearnWithUs />

        <Footer />
      </div>
    </>
  );
};

export default OnBoardingView;
