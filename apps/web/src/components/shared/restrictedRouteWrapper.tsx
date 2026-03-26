"use client";

import React from "react";
import { usePathname } from "next/navigation";
import DashboardNavbarV1 from "@repo/ui/components/shared/dashboardLayout/dashboardNavbarV1";
import DashboardNavbarV2 from "@repo/ui/components/shared/dashboardLayout/dashboardNavabarV2";
import UpgradeContent from "./upgradeContent";
import { useAuth } from "../../lib/hooks/authHook";
import { useACL } from "../../lib/hooks/useACL";
import { signoutHandler } from "./signoutHandler";
import { useRouter } from "nextjs-toploader/app";
import { FeatureKey } from "../../lib/const/acl.consts";
import StripeController from "../../controllers/stripeController";
import { getBaseUrl } from "../../lib/utils/redirectUtils";
import ToastController from "../../controllers/toastController";

interface RestrictedRouteWrapperProps {
  feature: FeatureKey | null;
  route: string;
  sideBarLinks?: any[];
  onLockedItemClick?: (link: any) => void;
}

/**
 * RestrictedRouteWrapper - Shows navbar + upgrade content for restricted routes
 * Determines which navbar to show based on the route
 */
const RestrictedRouteWrapper: React.FC<RestrictedRouteWrapperProps> = ({
  feature,
  route,
  sideBarLinks,
  onLockedItemClick,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { isSubscriptionActive } = useACL();

  // Determine which navbar to show based on route
  const getNavbar = () => {
    // Routes that use DashboardNavbarV1
    if (route === "/dashboard" || route.startsWith("/dashboard/")) {
      return (
        <DashboardNavbarV1
          title={`Hey ${user?.name || "User"}!`}
          onSignOut={signoutHandler().handleSignOut}
          onManageSubscription={async () => {
            try {
              const baseUrl = getBaseUrl();
              const res: any = await StripeController.manageSubscription({
                redirectUrl: baseUrl,
              });
              if (res?.data?.url) {
                router.push(res?.data?.url);
              }
            } catch (error) {
              console.log(error, "error in manage subscription");
              ToastController.error("Failed to manage subscription.");
            }
          }}
          onProfileClick={() => router.push("/my-profile")}
          hasSubscription={!!isSubscriptionActive}
        />
      );
    }

    // Routes that use DashboardNavbarV2
    if (
      route === "/flash-cards" ||
      route.startsWith("/flash-cards/") ||
      route === "/tumours" ||
      route.startsWith("/tumours/") ||
      route === "/tests" ||
      route.startsWith("/tests/") ||
      route === "/exams" ||
      route.startsWith("/exams/")
    ) {
      // Get feature name for title
      const featureNames: Record<string, string> = {
        "/flash-cards": "Flashcards",
        "/tumours": "Tumours",
        "/tests": "Tests",
        "/exams": "Exams",
      };

      const baseRoute = Object.keys(featureNames).find((r) =>
        route.startsWith(r)
      ) as keyof typeof featureNames | undefined;
      const title =
        baseRoute && featureNames[baseRoute]
          ? featureNames[baseRoute]
          : "Feature";

      return (
        <DashboardNavbarV2
          title={title}
          onSearch={() => {}}
          searchPlaceholder="Search.."
          filters={{ sortBy: "" }}
          setFilters={() => {}}
          hideSortBy={false}
          onSignOut={signoutHandler().handleSignOut}
          onProfileClick={() => router.push("/my-profile")}
          hasSubscription={!!isSubscriptionActive}
          sideBarLinks={sideBarLinks}
          onLockedItemClick={onLockedItemClick}
          currentSearchValue={undefined}
          buttonChild={undefined}
        />
      );
    }

    // Default navbar
    return (
      <DashboardNavbarV1
        title="Feature Locked"
        onSignOut={signoutHandler().handleSignOut}
        onProfileClick={() => router.push("/my-profile")}
        hasSubscription={!!isSubscriptionActive}
      />
    );
  };

  return (
    <>
      {getNavbar()}
      <UpgradeContent feature={feature} route={route} />
    </>
  );
};

export default RestrictedRouteWrapper;
