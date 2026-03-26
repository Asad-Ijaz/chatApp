/**
 * Redirect URL utilities for handling post-login/register redirects
 * Used when users click on subscription plans before logging in
 */

const REDIRECT_KEY = "post_auth_redirect";
const SELECTED_PLAN_KEY = "selected_plan_id";

/**
 * Store the URL to redirect to after authentication
 */
export const setPostAuthRedirect = (url: string): void => {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(REDIRECT_KEY, url);
  }
};

/**
 * Get the stored redirect URL
 */
export const getPostAuthRedirect = (): string | null => {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem(REDIRECT_KEY);
  }
  return null;
};

/**
 * Clear the stored redirect URL
 */
export const clearPostAuthRedirect = (): void => {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(REDIRECT_KEY);
  }
};

/**
 * Store the selected plan ID for after authentication
 */
export const setSelectedPlanId = (planId: string): void => {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(SELECTED_PLAN_KEY, planId);
  }
};

/**
 * Get the stored selected plan ID
 */
export const getSelectedPlanId = (): string | null => {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem(SELECTED_PLAN_KEY);
  }
  return null;
};

/**
 * Clear the stored selected plan ID
 */
export const clearSelectedPlanId = (): void => {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(SELECTED_PLAN_KEY);
  }
};

/**
 * Store both redirect URL and selected plan
 */
export const setSubscriptionRedirect = (redirectUrl: string, planId?: string): void => {
  setPostAuthRedirect(redirectUrl);
  if (planId) {
    setSelectedPlanId(planId);
  }
};

/**
 * Get and clear the redirect URL (use once after login)
 */
export const consumePostAuthRedirect = (): string | null => {
  const redirect = getPostAuthRedirect();
  clearPostAuthRedirect();
  return redirect;
};

/**
 * Get and clear the selected plan ID (use once after login)
 */
export const consumeSelectedPlanId = (): string | null => {
  const planId = getSelectedPlanId();
  clearSelectedPlanId();
  return planId;
};

/**
 * Clear all subscription-related redirect data
 */
export const clearSubscriptionRedirect = (): void => {
  clearPostAuthRedirect();
  clearSelectedPlanId();
};

/**
 * Get the base URL (origin) of the current application
 * Returns localhost:3000 in development or the actual origin in production
 */
export const getBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "http://localhost:3000";
};

