"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useACL } from "../../lib/hooks/useACL";
import { FeatureKey, SUBSCRIPTION_PLANS } from "../../lib/const/acl.consts";
import { Button } from "@repo/ui/components/ui/button";
import { Lock, Crown, ArrowLeft, Sparkles } from "lucide-react";

interface SubscriptionGuardProps {
  children: React.ReactNode;
  feature?: FeatureKey;
  fallback?: React.ReactNode;
  showUpgradeUI?: boolean;
}

/**
 * SubscriptionGuard - Protects routes/components based on subscription level
 *
 * Optimistic rendering: Shows content by default, only blocks when 100% certain user lacks access.
 * Waits for syncProfile to complete before making access decisions.
 */
export const SubscriptionGuard: React.FC<SubscriptionGuardProps> = ({
  children,
  feature,
  fallback,
  showUpgradeUI = true,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const authState = useSelector(
    (state: { Auth: { user: any } }) => state.Auth.user
  );
  const {
    canAccess,
    getFeatureFromRoute,
    getUpgradeMessage,
    getFormattedRequiredPlans,
    getFeatureDisplayName,
    PLAN_DISPLAY_NAMES,
    currentPlan,
  } = useACL();

  const targetFeature = feature || getFeatureFromRoute(pathname || "");
  const [mounted, setMounted] = useState(false);
  const initialSubRef = useRef<{ sub: any; userSub: boolean } | null>(null);
  const syncCompleteRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Track initial state and detect sync completion in one effect
  useEffect(() => {
    if (!mounted || !authState?.user) return;

    // Capture initial state once
    if (!initialSubRef.current) {
      initialSubRef.current = {
        sub: authState.subscription,
        userSub: authState.userSubscription,
      };
      return;
    }

    // Detect sync completion: subscription changed OR we have real data
    const { sub: initSub, userSub: initUserSub } = initialSubRef.current;
    const currentSub = authState.subscription;
    const currentUserSub = authState.userSubscription;

    if (
      currentSub !== initSub ||
      currentUserSub !== initUserSub ||
      (currentSub !== null && currentSub !== undefined)
    ) {
      syncCompleteRef.current = true;
    }
  }, [
    mounted,
    authState?.user,
    authState?.subscription,
    authState?.userSubscription,
  ]);

  // Determine if auth is stable (syncProfile completed)
  const isAuthStable = useMemo(() => {
    if (!mounted || !authState?.user) return false;

    const sub = authState.subscription;
    const userSub = authState.userSubscription;

    // If we have subscription data, sync must be complete
    if (sub !== null && sub !== undefined) {
      syncCompleteRef.current = true;
      return true;
    }

    // If sync detected complete AND userSubscription is false, we're stable
    if (syncCompleteRef.current && userSub === false && sub === null) {
      return true;
    }

    return false;
  }, [mounted, authState]);

  // Access check: optimistic until stable, then use ACL
  const hasAccess = useMemo(() => {
    if (!targetFeature) return true;
    return !isAuthStable || canAccess(targetFeature);
  }, [targetFeature, isAuthStable, canAccess]);

  // Render content if user has access
  if (hasAccess) return <>{children}</>;

  // User blocked - show fallback or guard UI
  if (fallback) return <>{fallback}</>;
  if (!showUpgradeUI) return null;

  // Prepare guard UI data
  const featureName = targetFeature
    ? getFeatureDisplayName(targetFeature)
    : "this feature";
  const requiredPlanName = targetFeature
    ? getFormattedRequiredPlans(targetFeature)
    : "a paid plan";
  const upgradeMessage = targetFeature
    ? getUpgradeMessage(targetFeature)
    : `Please upgrade your subscription to "${requiredPlanName}" plan to access this feature.`;
  const currentPlanName = PLAN_DISPLAY_NAMES[currentPlan] || "Free";
  const hasNoSubscription = currentPlan === SUBSCRIPTION_PLANS.FREE;

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white rounded-[24px] shadow-xl border border-gray-100 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-8 text-center">
          {/* Lock Icon */}
          <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-full shadow-lg flex items-center justify-center">
            <Lock className="w-12 h-12 text-primary" />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold font-acorn text-black mb-2">
            {featureName} is Locked
          </h2>

          {/* Subtitle */}
          <p className="text-gray-600 text-sm font-ttCommons">
            {hasNoSubscription
              ? "You need a subscription to access this feature"
              : "Your current plan doesn't include this feature"}
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Current Plan Badge */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-200">
              <span className="text-sm text-gray-500">Your Plan:</span>
              <span
                className={`text-sm font-bold ${hasNoSubscription ? "text-gray-400" : "text-black"}`}
              >
                {currentPlanName}
              </span>
            </div>
          </div>

          {/* Upgrade Message */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-amber-800 text-center font-ttCommons leading-relaxed">
              {upgradeMessage}
            </p>
          </div>

          {/* Required Plan Highlight */}
          <div className="flex items-center justify-center gap-3 mb-8 p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl border border-primary/20">
            <Crown className="w-6 h-6 text-primary flex-shrink-0" />
            <div className="text-center">
              <span className="text-sm text-gray-600 block">
                Upgrade to access {featureName}:
              </span>
              <span className="text-lg font-bold text-black font-acorn">
                {requiredPlanName}
              </span>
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

          {/* Help text */}
          <p className="text-center text-xs text-gray-400 mt-6 font-ttCommons">
            Need help? Contact our support team for assistance.
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * withSubscriptionGuard - HOC for protecting pages
 *
 * Usage:
 * export default withSubscriptionGuard(MyPage, "tests");
 */
export function withSubscriptionGuard<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  feature?: FeatureKey
) {
  const WithGuard: React.FC<P> = (props) => {
    return (
      <SubscriptionGuard feature={feature}>
        <WrappedComponent {...props} />
      </SubscriptionGuard>
    );
  };

  WithGuard.displayName = `withSubscriptionGuard(${WrappedComponent.displayName || WrappedComponent.name || "Component"})`;

  return WithGuard;
}

export default SubscriptionGuard;
