"use client";

import { useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import {
  FEATURE_ACCESS,
  FeatureKey,
  PLAN_HIERARCHY,
  PLAN_DISPLAY_NAMES,
  FEATURE_DISPLAY_NAMES,
  ROUTE_TO_FEATURE,
  SubscriptionPlanType,
  SUBSCRIPTION_PLANS,
  getPlanFromIntervalCount,
  getMinimumPlanForFeature,
  getUpgradeMessageForFeature,
  canPlanAccessFeature,
  getFeaturesForPlan,
  getAvailablePlanNamesForFeature,
  getFormattedPlanNames,
} from "../const/acl.consts";

export const useACL = () => {
  const authState = useSelector((state: any) => state.Auth.user);

  const subscription = authState?.subscription;
  const userSubscription = authState?.userSubscription || false;

  // Get current user's plan type
  const currentPlan: SubscriptionPlanType = useMemo(() => {
    if (!userSubscription || !subscription) {
      return SUBSCRIPTION_PLANS.FREE;
    }

    const intervalCount = subscription?.plan?.interval_count;
    const status = subscription?.status;

    return getPlanFromIntervalCount(intervalCount, userSubscription, status);
  }, [subscription, userSubscription]);

  // Get subscription status
  const isSubscriptionActive = useMemo(() => {
    return userSubscription && subscription?.status === "active";
  }, [subscription, userSubscription]);

  // Check if user can access a specific feature
  const canAccess = useCallback(
    (feature: FeatureKey): boolean => {
      return canPlanAccessFeature(currentPlan, feature);
    },
    [currentPlan]
  );

  // Get feature key from route
  const getFeatureFromRoute = useCallback((route: string): FeatureKey | null => {
    // Exact match first
    if (ROUTE_TO_FEATURE[route]) {
      return ROUTE_TO_FEATURE[route];
    }

    // Check for routes that start with a known prefix
    for (const [routePrefix, feature] of Object.entries(ROUTE_TO_FEATURE)) {
      if (route.startsWith(routePrefix)) {
        return feature;
      }
    }

    return null;
  }, []);

  // Check if user can access a route
  const canAccessRoute = useCallback(
    (route: string): boolean => {
      const feature = getFeatureFromRoute(route);
      if (!feature) return true; // Unknown routes are accessible by default
      return canAccess(feature);
    },
    [getFeatureFromRoute, canAccess]
  );

  // Get required plan for a feature
  const getRequiredPlan = useCallback((feature: FeatureKey): SubscriptionPlanType => {
    return getMinimumPlanForFeature(feature);
  }, []);

  // Get required plan display name for a feature
  const getRequiredPlanName = useCallback(
    (feature: FeatureKey): string => {
      const requiredPlan = getRequiredPlan(feature);
      return PLAN_DISPLAY_NAMES[requiredPlan];
    },
    [getRequiredPlan]
  );

  // Get all available plan names for a feature (for features with multiple plan options)
  const getAvailablePlanNames = useCallback(
    (feature: FeatureKey): string[] => {
      return getAvailablePlanNamesForFeature(feature);
    },
    []
  );

  // Get formatted plan names string (e.g., "6 Months or 12 Months")
  const getFormattedRequiredPlans = useCallback(
    (feature: FeatureKey): string => {
      const planNames = getAvailablePlanNames(feature);
      return getFormattedPlanNames(planNames);
    },
    [getAvailablePlanNames]
  );

  // Get upgrade message for a feature (includes plan name)
  const getUpgradeMessage = useCallback(
    (feature: FeatureKey): string => {
      // Use formatted plan names (e.g., "6 Months or 12 Months") for better UX
      const requiredPlanName = getFormattedRequiredPlans(feature);
      return getUpgradeMessageForFeature(feature, requiredPlanName);
    },
    [getFormattedRequiredPlans]
  );

  // Get upgrade message for a route
  const getRouteUpgradeMessage = useCallback(
    (route: string): string => {
      const feature = getFeatureFromRoute(route);
      if (!feature) {
        return "Please upgrade your subscription to access this feature.";
      }
      return getUpgradeMessage(feature);
    },
    [getFeatureFromRoute, getUpgradeMessage]
  );

  // Check if current plan is lower than required
  const needsUpgrade = useCallback(
    (feature: FeatureKey): boolean => {
      const requiredPlan = getRequiredPlan(feature);
      return PLAN_HIERARCHY[currentPlan] < PLAN_HIERARCHY[requiredPlan];
    },
    [currentPlan, getRequiredPlan]
  );

  // Get all accessible features for current plan
  const accessibleFeatures = useMemo((): FeatureKey[] => {
    return getFeaturesForPlan(currentPlan);
  }, [currentPlan]);

  // Get all restricted features for current plan
  const restrictedFeatures = useMemo((): FeatureKey[] => {
    return (Object.keys(FEATURE_ACCESS) as FeatureKey[]).filter(
      (feature) => !canPlanAccessFeature(currentPlan, feature)
    );
  }, [currentPlan]);

  // Get sidebar links with access info
  const getSidebarLinksWithAccess = useCallback(
    (links: { slug: string; name: string; [key: string]: any }[]) => {
      return links.map((link) => {
        const feature = getFeatureFromRoute(link.slug);
        const hasAccess = feature ? canAccess(feature) : true;
        const requiredPlan = feature ? getRequiredPlan(feature) : null;
        // Use formatted plan names (e.g., "6 Months or 12 Months") instead of just minimum
        const requiredPlanName = feature
          ? getFormattedRequiredPlans(feature)
          : requiredPlan
            ? PLAN_DISPLAY_NAMES[requiredPlan]
            : null;

        return {
          ...link,
          hasAccess,
          isLocked: !hasAccess,
          requiredPlan,
          requiredPlanName,
          upgradeMessage: feature ? getUpgradeMessage(feature) : null,
        };
      });
    },
    [
      getFeatureFromRoute,
      canAccess,
      getRequiredPlan,
      getFormattedRequiredPlans,
      getUpgradeMessage,
    ]
  );

  // Get feature display name
  const getFeatureDisplayName = useCallback((feature: FeatureKey): string => {
    return FEATURE_DISPLAY_NAMES[feature] || feature;
  }, []);

  return {
    // State
    currentPlan,
    currentPlanName: PLAN_DISPLAY_NAMES[currentPlan],
    isSubscriptionActive,
    subscription,
    userSubscription,

    // Feature access
    canAccess,
    canAccessRoute,
    needsUpgrade,
    accessibleFeatures,
    restrictedFeatures,

    // Helpers
    getFeatureFromRoute,
    getFeatureDisplayName,
    getUpgradeMessage,
    getRouteUpgradeMessage,
    getRequiredPlan,
    getRequiredPlanName,
    getAvailablePlanNames,
    getFormattedRequiredPlans,
    getSidebarLinksWithAccess,

    // Constants for external use
    SUBSCRIPTION_PLANS,
    FEATURE_ACCESS,
    PLAN_DISPLAY_NAMES,
    FEATURE_DISPLAY_NAMES,
  };
};

export default useACL;

