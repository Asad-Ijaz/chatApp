"use client";

import DashboardLayout from "@/components/shared/dashboardLayout";
import React, { useMemo, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useACL } from "../../../lib/hooks/useACL";
import {
  MLPDashboardIcon,
  MLPExamsIcon,
  MLPFlashCardIcon,
  MLPTestsIcon,
  MLPTumoursIcon,
} from "@repo/ui/components/shared/icons";
import UpgradeModal from "../../shared/upgradeModal";
import RestrictedRouteWrapper from "../../shared/restrictedRouteWrapper";
import { useRouteGuard } from "../../../lib/hooks/useRouteGuard";
import { FeatureKey } from "../../../lib/const/acl.consts";
import { RouteGuardProvider } from "../../../contexts/RouteGuardContext";

interface LockedLinkInfo {
  name: string;
  requiredPlanName: string;
}

const ProtectedLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const {
    getSidebarLinksWithAccess,
    currentPlanName,
    getFeatureFromRoute,
    getFormattedRequiredPlans,
    canAccessRoute,
    getFeatureDisplayName,
  } = useACL();

  // Track restricted route to show upgrade content instead of page content
  // This check happens synchronously BEFORE rendering children to prevent loading states
  const restrictedRoute = useMemo(() => {
    if (!pathname) return null;

    // Skip check for dashboard route (always accessible)
    if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
      return null;
    }

    const hasAccess = canAccessRoute(pathname);
    if (!hasAccess) {
      const feature = getFeatureFromRoute(pathname);
      return { feature, route: pathname };
    }

    return null;
  }, [pathname, canAccessRoute, getFeatureFromRoute]);

  // Modal state for locked items (for clicks, not direct access)
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [lockedLinkInfo, setLockedLinkInfo] = useState<LockedLinkInfo | null>(
    null
  );

  // Show upgrade modal for blocked routes (from clicks)
  const showUpgradeModal = useCallback(
    (feature: FeatureKey | null, route: string) => {
      const featureName = feature
        ? getFeatureDisplayName(feature)
        : "This feature";
      const formattedPlans = feature
        ? getFormattedRequiredPlans(feature)
        : "a paid plan";

      setLockedLinkInfo({
        name: featureName,
        requiredPlanName: formattedPlans,
      });
      setIsUpgradeModalOpen(true);
    },
    [getFeatureDisplayName, getFormattedRequiredPlans]
  );

  // Handler for when a locked sidebar item is clicked
  const handleLockedItemClick = useCallback(
    (link: any) => {
      // Get the feature from the route
      const feature = getFeatureFromRoute(link.slug);
      // Get formatted plan names (e.g., "6 Months or 12 Months")
      const formattedPlans = feature
        ? getFormattedRequiredPlans(feature)
        : link.requiredPlanName || "a paid plan";

      setLockedLinkInfo({
        name: link.name,
        requiredPlanName: formattedPlans,
      });
      setIsUpgradeModalOpen(true);
    },
    [getFeatureFromRoute, getFormattedRequiredPlans]
  );

  // Handler for blocked route from cards or other navigation
  const handleBlockedRoute = useCallback(
    (route: string) => {
      const feature = getFeatureFromRoute(route);
      showUpgradeModal(feature, route);
    },
    [getFeatureFromRoute, showUpgradeModal]
  );

  // Handler to close modal
  const handleCloseModal = useCallback(() => {
    setIsUpgradeModalOpen(false);
    setLockedLinkInfo(null);
  }, []);

  // Handler to navigate to upgrade/pricing page
  const handleUpgrade = useCallback(() => {
    setIsUpgradeModalOpen(false);
    setLockedLinkInfo(null);
    router.push("/#pricing");
  }, [router]);

  // Define sidebar links with icon components (color will be determined in sidebar based on lock status)
  const baseSideBarLinks = useMemo(
    () => [
      {
        iconComponent: MLPDashboardIcon,
        name: "Dashboard",
        slug: "/dashboard",
        isComingSoon: false,
      },
      {
        iconComponent: MLPFlashCardIcon,
        name: "Flashcards",
        slug: "/flash-cards",
        isComingSoon: false,
      },
      {
        iconComponent: MLPTumoursIcon,
        name: "Tumours",
        slug: "/tumours",
        isComingSoon: false,
      },
      {
        iconComponent: MLPTestsIcon,
        name: "Tests",
        slug: "/tests",
        isComingSoon: false,
      },
      {
        iconComponent: MLPExamsIcon,
        name: "Exams",
        slug: "/exams",
        isComingSoon: false,
      },
    ],
    []
  );

  // Get sidebar links with ACL access info (cast to any to preserve icon and isComingSoon properties)
  const sideBarLinksWithAccess: any = useMemo(
    () => getSidebarLinksWithAccess(baseSideBarLinks as any),
    [baseSideBarLinks, getSidebarLinksWithAccess]
  );

  // If route is restricted, show navbar + upgrade content instead of children
  const contentToRender = restrictedRoute ? (
    <RestrictedRouteWrapper
      feature={restrictedRoute.feature}
      route={restrictedRoute.route}
      sideBarLinks={sideBarLinksWithAccess}
      onLockedItemClick={handleLockedItemClick}
    />
  ) : (
    children
  );

  return (
    <RouteGuardProvider onBlockedRoute={handleBlockedRoute}>
      <DashboardLayout
        sideBarLinks={sideBarLinksWithAccess}
        onLockedItemClick={handleLockedItemClick}
      >
        {contentToRender}
      </DashboardLayout>

      {/* Upgrade Modal for locked sidebar items and card clicks */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={handleCloseModal}
        onUpgrade={handleUpgrade}
        featureName={lockedLinkInfo?.name || "This feature"}
        requiredPlanName={lockedLinkInfo?.requiredPlanName || "a paid"}
        currentPlanName={currentPlanName}
      />
    </RouteGuardProvider>
  );
};

export default ProtectedLayout;
