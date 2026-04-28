"use client";

import { ReactNode, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import AuthLayout from "../shared/Layout/authLayout";
// import DashboardLayout from "@repo//ui/src/components/shared/dashboardLayout";

/** VideoSDK/socket.io need `window`/`self`; must not load on the server (Vercel SSR). */
const ChatSystemView = dynamic(
  () => import("../../views/protected/chatDashboardView"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{ minHeight: "100vh", backgroundColor: "#0F0F12" }}
        className="animate-pulse"
      />
    ),
  },
);

interface LayoutWrapperProps {
  children: ReactNode;
}

const LayoutWrapper = ({ children }: LayoutWrapperProps) => {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Prevent flash by waiting for client-side hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Wait for pathname to be available before rendering
  // This prevents flash of wrong layout during hydration
  if (!mounted || !pathname) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--background, #f5f5f5)",
        }}
      />
    );
  }

  const isPublicRoute = pathname === "/sign-in";

  // If we're on the sign-in page, always show auth layout
  if (isPublicRoute) {
    return <AuthLayout>{children}</AuthLayout>;
  }

  interface SidebarLink {
    icon?: React.ReactElement;
    iconComponent?: React.ComponentType<{ color?: string }>;
    name: string;
    slug: string;
    isComingSoon: boolean;
  }

  return (
    <ChatSystemView />
    // <DashboardLayout sideBarLinks={sideBarLinks}>{children}</DashboardLayout>
  );
};

export default LayoutWrapper;
