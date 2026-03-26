// Subscription plan types based on interval_count (months)
export const SUBSCRIPTION_PLANS = {
  FREE: "free",
  FOUR_MONTH: "4_month",
  SIX_MONTH: "6_month",
  YEARLY: "12_month",
} as const;

export type SubscriptionPlanType =
  (typeof SUBSCRIPTION_PLANS)[keyof typeof SUBSCRIPTION_PLANS];

/**
 * Feature Access Matrix:
 * - FREE (No subscription): Only Dashboard
 * - 4 Months: Dashboard + Flashcards + Tumours
 * - 6 Months: All features (Dashboard + Flashcards + Tumours + Tests + Exams)
 * - 12 Months (Yearly): All features (Dashboard + Flashcards + Tumours + Tests + Exams)
 */
export const FEATURE_ACCESS = {
  // Dashboard is always accessible (even without subscription)
  dashboard: [
    SUBSCRIPTION_PLANS.FREE,
    SUBSCRIPTION_PLANS.FOUR_MONTH,
    SUBSCRIPTION_PLANS.SIX_MONTH,
    SUBSCRIPTION_PLANS.YEARLY,
  ],
  // Flashcards - accessible to 4 month and above
  "flash-cards": [
    SUBSCRIPTION_PLANS.FOUR_MONTH,
    SUBSCRIPTION_PLANS.SIX_MONTH,
    SUBSCRIPTION_PLANS.YEARLY,
  ],
  // Tumours - accessible to 4 month and above
  tumours: [
    SUBSCRIPTION_PLANS.FOUR_MONTH,
    SUBSCRIPTION_PLANS.SIX_MONTH,
    SUBSCRIPTION_PLANS.YEARLY,
  ],
  // Tests - accessible to 6 month and above
  tests: [SUBSCRIPTION_PLANS.SIX_MONTH, SUBSCRIPTION_PLANS.YEARLY],
  // Exams - accessible to 6 month and above (changed from yearly only)
  exams: [SUBSCRIPTION_PLANS.SIX_MONTH, SUBSCRIPTION_PLANS.YEARLY],
} as const;

export type FeatureKey = keyof typeof FEATURE_ACCESS;

// Route to feature mapping
export const ROUTE_TO_FEATURE: Record<string, FeatureKey> = {
  "/dashboard": "dashboard",
  "/flash-cards": "flash-cards",
  "/tumours": "tumours",
  "/tests": "tests",
  "/exams": "exams",
  "/ongoing-tests": "tests",
  "/ongoing-exams": "exams",
};

// Plan display names for UI
export const PLAN_DISPLAY_NAMES: Record<SubscriptionPlanType, string> = {
  [SUBSCRIPTION_PLANS.FREE]: "Free",
  [SUBSCRIPTION_PLANS.FOUR_MONTH]: "4 Months",
  [SUBSCRIPTION_PLANS.SIX_MONTH]: "6 Months",
  [SUBSCRIPTION_PLANS.YEARLY]: "12 Months",
};

// Feature display names for UI
export const FEATURE_DISPLAY_NAMES: Record<FeatureKey, string> = {
  dashboard: "Dashboard",
  "flash-cards": "Flashcards",
  tumours: "Tumour Mode",
  tests: "Test Mode",
  exams: "Exam Mode",
};

// Upgrade messages for each feature (dynamically includes required plan name)
export const getUpgradeMessageForFeature = (
  feature: FeatureKey,
  requiredPlanName: string
): string => {
  const featureName = FEATURE_DISPLAY_NAMES[feature];

  switch (feature) {
    case "dashboard":
      return "Welcome to your dashboard!";
    case "flash-cards":
      return `Upgrade your subscription to "${requiredPlanName}" plan to access ${featureName} and enhance your learning experience.`;
    case "tumours":
      return `Upgrade your subscription to "${requiredPlanName}" plan to access ${featureName} and master complex clinical cases.`;
    case "tests":
      return `Upgrade your subscription to "${requiredPlanName}" plan to access ${featureName} and practice with real exam conditions.`;
    case "exams":
      return `Upgrade your subscription to "${requiredPlanName}" plan to access ${featureName} and get the complete examination experience.`;
    default:
      return `Upgrade your subscription to "${requiredPlanName}" plan to access this feature.`;
  }
};

// Plan hierarchy for comparison (higher number = better plan)
export const PLAN_HIERARCHY: Record<SubscriptionPlanType, number> = {
  [SUBSCRIPTION_PLANS.FREE]: 0,
  [SUBSCRIPTION_PLANS.FOUR_MONTH]: 4,
  [SUBSCRIPTION_PLANS.SIX_MONTH]: 6,
  [SUBSCRIPTION_PLANS.YEARLY]: 12,
};

// Helper to get plan type from interval_count
export const getPlanFromIntervalCount = (
  intervalCount: number | null | undefined,
  hasSubscription: boolean,
  subscriptionStatus?: string
): SubscriptionPlanType => {
  // If no subscription or subscription is not active
  if (!hasSubscription || !intervalCount) {
    return SUBSCRIPTION_PLANS.FREE;
  }

  // Check if subscription status is active
  if (subscriptionStatus && subscriptionStatus !== "active") {
    return SUBSCRIPTION_PLANS.FREE;
  }

  // Determine plan based on interval_count (months)
  if (intervalCount >= 12) {
    return SUBSCRIPTION_PLANS.YEARLY;
  } else if (intervalCount >= 6) {
    return SUBSCRIPTION_PLANS.SIX_MONTH;
  } else if (intervalCount >= 4) {
    return SUBSCRIPTION_PLANS.FOUR_MONTH;
  }

  // For subscriptions less than 4 months, treat as free (no feature access beyond dashboard)
  return SUBSCRIPTION_PLANS.FREE;
};

// Get minimum required plan for a feature
export const getMinimumPlanForFeature = (
  feature: FeatureKey
): SubscriptionPlanType => {
  const allowedPlans = FEATURE_ACCESS[feature];

  // Find the plan with lowest hierarchy value (minimum required)
  let minPlan: SubscriptionPlanType = allowedPlans[0];
  let minHierarchy = PLAN_HIERARCHY[minPlan];

  for (const plan of allowedPlans) {
    if (PLAN_HIERARCHY[plan] < minHierarchy) {
      minHierarchy = PLAN_HIERARCHY[plan];
      minPlan = plan;
    }
  }

  return minPlan;
};

// Check if a plan can access a feature
export const canPlanAccessFeature = (
  plan: SubscriptionPlanType,
  feature: FeatureKey
): boolean => {
  const allowedPlans = FEATURE_ACCESS[feature];
  return (allowedPlans as readonly SubscriptionPlanType[]).includes(plan);
};

// Get all features accessible by a plan
export const getFeaturesForPlan = (plan: SubscriptionPlanType): FeatureKey[] => {
  return (Object.keys(FEATURE_ACCESS) as FeatureKey[]).filter((feature) =>
    canPlanAccessFeature(plan, feature)
  );
};

// Get all available plans for a feature (returns array of plan types)
export const getAvailablePlansForFeature = (
  feature: FeatureKey
): SubscriptionPlanType[] => {
  return [...FEATURE_ACCESS[feature]];
};

// Get display names for all available plans for a feature
export const getAvailablePlanNamesForFeature = (
  feature: FeatureKey
): string[] => {
  const plans = getAvailablePlansForFeature(feature);
  return plans.map((plan) => PLAN_DISPLAY_NAMES[plan]);
};

// Get formatted plan names string (e.g., "6 Months or 12 Months")
export const getFormattedPlanNames = (planNames: string[]): string => {
  if (planNames.length === 0) return "";
  if (planNames.length === 1) return planNames[0]!;
  if (planNames.length === 2) {
    return `${planNames[0]!} or ${planNames[1]!}`;
  }
  // For more than 2, use "X, Y, or Z" format
  const lastPlan = planNames[planNames.length - 1];
  if (!lastPlan) return "";
  const otherPlans = planNames.slice(0, -1).join(", ");
  return `${otherPlans}, or ${lastPlan}`;
};

