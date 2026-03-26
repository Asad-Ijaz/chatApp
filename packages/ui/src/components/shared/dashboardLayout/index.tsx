"use client";

import { useEffect, useState, ReactNode } from "react";
import DashboardSidebar from "./dashboardSidebar";

interface SidebarLink {
  icon?: React.ReactElement;
  iconComponent?: React.ComponentType<{ color?: string }>;
  name: string;
  slug: string;
  isComingSoon: boolean;
  hasAccess?: boolean;
  isLocked?: boolean;
  requiredPlanName?: string | null;
}

interface LayoutProps {
  children: ReactNode;
  sideBarLinks?: SidebarLink[];
  onLockedItemClick?: (link: SidebarLink) => void;
}

const STORAGE_KEY = "sidebar_compress_state";

const DashboardLayout = ({
  children,
  sideBarLinks,
  onLockedItemClick,
}: LayoutProps) => {
  // Always start uncompressed (false) - compressed state is session-only
  const [isSidebarCompress, setIsSidebarCompress] = useState<boolean>(false);

  // On mount: Reset localStorage to false (uncompressed) and initialize state
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Always reset to uncompressed on page load/reload
    localStorage.setItem(STORAGE_KEY, "false");
    setIsSidebarCompress(false);
  }, []);

  // Toggle sidebar - only affects current session, not persisted
  const toggleSidebar = () => {
    setIsSidebarCompress((prev) => {
      const newState = !prev;
      // Optionally save to localStorage for current session only
      // But it will be reset to false on next reload
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, String(newState));
      }
      return newState;
    });
  };
  return (
    <>
      <div className="sm:flex flex-row w-full min-h-screen ">
        {/* <div className="sticky sm:block hidden top-0 h-screen shrink-0 2xl:py-[30px] py-4 2xl:pl-[30px] pl-4">
          <DashboardSidebar
            isSidebarCompress={isSidebarCompress}
            toggleSidebar={toggleSidebar}
            sideBarLinks={sideBarLinks}
            onLockedItemClick={onLockedItemClick}
          />
        </div> */}
        {/* <div className="w-[250px] bg-red-500"></div> */}
        <div className="flex-1   2xl:mb-[30px] ">
          <div className="min-h-[calc(100vh)]     rounded-[20px]  ">
            {children}
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardLayout;
