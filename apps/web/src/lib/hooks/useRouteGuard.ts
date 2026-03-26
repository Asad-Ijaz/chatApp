"use client";

import { useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useACL } from "./useACL";
import { FeatureKey } from "../const/acl.consts";

interface RouteGuardOptions {
  onBlocked?: (feature: FeatureKey | null, route: string) => void;
  redirectTo?: string;
}

/**
 * Hook to guard routes based on subscription
 * Returns a function that checks access before navigation
 */
export const useRouteGuard = (options: RouteGuardOptions = {}) => {
  const router = useRouter();
  const pathname = usePathname();
  const {
    canAccessRoute,
    getFeatureFromRoute,
    getFormattedRequiredPlans,
    getFeatureDisplayName,
  } = useACL();

  const checkAndNavigate = useCallback(
    (route: string): boolean => {
      // Check if user can access this route
      const hasAccess = canAccessRoute(route);

      if (!hasAccess) {
        const feature = getFeatureFromRoute(route);

        // Call the blocked callback if provided
        if (options.onBlocked) {
          options.onBlocked(feature, route);
        } else {
          // Default: redirect to dashboard
          const redirectTo = options.redirectTo || "/dashboard";
          router.push(redirectTo);
        }

        return false;
      }

      return true;
    },
    [canAccessRoute, getFeatureFromRoute, router, options]
  );

  const navigateWithGuard = useCallback(
    (route: string) => {
      if (checkAndNavigate(route)) {
        router.push(route);
      }
    },
    [checkAndNavigate, router]
  );

  // Check current route access
  const canAccessCurrentRoute = useCallback(() => {
    return canAccessRoute(pathname || "");
  }, [canAccessRoute, pathname]);

  return {
    checkAndNavigate,
    navigateWithGuard,
    canAccessCurrentRoute,
    canAccessRoute,
  };
};
