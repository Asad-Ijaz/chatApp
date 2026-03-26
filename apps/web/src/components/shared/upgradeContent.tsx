"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui/components/ui/button";
import { Lock, Crown, ArrowLeft, Sparkles } from "lucide-react";
import { useACL } from "../../lib/hooks/useACL";
import { FeatureKey } from "../../lib/const/acl.consts";
import { Typography } from "@/components/shared/typography";

interface UpgradeContentProps {
  feature: FeatureKey | null;
  route: string;
}

/**
 * UpgradeContent - Shows upgrade UI instead of route content
 * Used when user tries to access a restricted route
 */
const UpgradeContent: React.FC<UpgradeContentProps> = ({ feature, route }) => {
  const router = useRouter();
  const {
    getFeatureDisplayName,
    getFormattedRequiredPlans,
    getUpgradeMessage,
    PLAN_DISPLAY_NAMES,
    currentPlan,
  } = useACL();

  const featureName = feature ? getFeatureDisplayName(feature) : "This feature";
  const requiredPlanName = feature
    ? getFormattedRequiredPlans(feature)
    : "a paid plan";
  const upgradeMessage = feature
    ? getUpgradeMessage(feature)
    : `Please upgrade your subscription to "${requiredPlanName}" plan to access this feature.`;
  const currentPlanName = PLAN_DISPLAY_NAMES[currentPlan] || "Free";

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white rounded-[24px] shadow-xl border border-gray-100 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-6 md:p-8 text-center">
          {/* Lock Icon */}
          <div className="w-20 h-20 md:w-24 md:h-24 mx-auto mb-4 bg-white rounded-full shadow-lg flex items-center justify-center">
            <Lock className="w-10 h-10 md:w-12 md:h-12 text-primary" />
          </div>

          {/* Title */}
          <Typography
            variant="TSemibold24"
            className="!text-xl md:!text-2xl !font-acorn text-black mb-2"
          >
            {featureName} is Locked
          </Typography>

          {/* Subtitle */}
          <Typography
            variant="TMedium16"
            className="text-gray-600 text-sm font-ttCommons"
          >
            This feature is not available in your current plan.
          </Typography>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8">
          {/* Current Plan Badge */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-200">
              <span className="text-sm text-gray-500">Your Plan:</span>
              <span className="text-sm font-bold text-black">
                {currentPlanName}
              </span>
            </div>
          </div>

          {/* Upgrade Message */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <Crown className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <Typography
                  variant="TMedium16"
                  className="text-black mb-1 font-semibold"
                >
                  Upgrade Required
                </Typography>
                <Typography
                  variant="TMedium16"
                  className="text-gray-600 text-sm font-ttCommons"
                >
                  Upgrade to <strong>"{requiredPlanName}"</strong> plan to
                  access this feature.
                </Typography>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => router.push("/#pricing")}
              className="w-full h-12 text-base font-semibold"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Upgrade to {requiredPlanName}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard")}
              className="w-full h-11"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradeContent;

