"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Lock } from "lucide-react";

import { useWindowResize } from "@repo/ui/lib/helperFunction";
import {
  MLPDashboardIcon,
  MLPExamsIcon,
  MLPFlashCardIcon,
  MLPLogoIcon,
  MLPSettingIcon,
  MLPTestsIcon,
  MLPTumoursIcon,
  MLPWhiteLogoSmallIcon,
} from "@repo/ui/components/shared/icons";
import { Typography } from "../typography";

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
interface SidebarProps {
  isSidebarCompress: boolean | null;
  toggleSidebar: () => void;
  sideBarLinks?: SidebarLink[] | null;
  onLockedItemClick?: (link: SidebarLink) => void;
}

const DashboardSidebar = ({
  isSidebarCompress,
  toggleSidebar,
  sideBarLinks,
  onLockedItemClick,
}: SidebarProps) => {
  const pathname = usePathname();

  const { width } = useWindowResize();
  console.log("Path...", pathname);

  const defaultSideBarLinks: SidebarLink[] = [
    {
      icon: (
        <MLPDashboardIcon
          color={pathname === "/dashboard" ? "#FEB5DF" : "#ffffff"}
        />
      ),
      name: "Dashboard",
      slug: "/dashboard",
      isComingSoon: false,
    },
    {
      icon: (
        <MLPFlashCardIcon
          color={pathname.startsWith("/flash-cards") ? "#FEB5DF" : "#ffffff"}
        />
      ),
      name: "Flashcards",
      slug: "/flash-cards",
      isComingSoon: false,
    },
    {
      icon: (
        <MLPTumoursIcon
          color={pathname.startsWith("/tumours") ? "#FEB5DF" : "#ffffff"}
        />
      ),
      name: "Tumours",
      slug: "/tumours",
      isComingSoon: false,
    },
    {
      icon: (
        <MLPTestsIcon
          color={pathname.startsWith("/tests") ? "#FEB5DF" : "#ffffff"}
        />
      ),
      name: "Tests",
      slug: "/tests",
      isComingSoon: false,
    },
    {
      icon: (
        <MLPExamsIcon
          color={pathname.startsWith("/exams") ? "#FEB5DF" : "#ffffff"}
        />
      ),
      name: "Exams",
      slug: "/exams",
      isComingSoon: false,
    },

    // {
    //   icon: (
    //     <MLPSettingIcon
    //       color={pathname.startsWith("/settings") ? "#FEB5DF" : "#ffffff"}
    //     />
    //   ),
    //   name: "Settings",
    //   slug: "#",
    //   isComingSoon: false,
    // },
  ];

  const linksToRender = sideBarLinks || defaultSideBarLinks;

  return (
    <div className="w-full h-full relative z-50! ">
      <div
        onClick={() => toggleSidebar()}
        className={`z-50!  ${
          width >= 769 && isSidebarCompress ? "rotate-180" : "rotate-0"
        } w-6 h-6 md:flex hidden   justify-center items-center rounded-full bg-white absolute -right-3 top-[84px]  transition-all duration-300 cursor-pointer`}
        id="toggleButton"
      >
        <div className="w-[18px] h-[18px] bg-primary rounded-full flex justify-center items-center">
          <ChevronLeft className="w-4 h-4 text-black" />
        </div>
      </div>
      <div
        className={`z-50   gap-[30px]   bg-black rounded-[24px]   h-full flex flex-col transition-all duration-300 ${
          width >= 769 && !isSidebarCompress ? "w-[208px] " : "w-[68px] "
        }`}
      >
        <Link
          href="/"
          className=" p-5 border-b border-b-white/10 flex justify-center items-center"
        >
          {width >= 769 && !isSidebarCompress ? (
            <MLPLogoIcon color="white" />
          ) : (
            <MLPWhiteLogoSmallIcon />
          )}
        </Link>
        <div className="h-[calc(100vh-170px)] overflow-y-auto custom-scroll">
          <div
            id="sidebar"
            data-tour-id="sidebar-nav"
            className="flex flex-col 2xl:gap-10 gap-6 p-4 overflow-visible"
          >
            {linksToRender?.map((ls, index) => {
              // Check if route matches (but only consider active if NOT locked)
              const routeMatches =
                ls?.slug === "/"
                  ? pathname === "/"
                  : pathname.startsWith(ls?.slug);
              const isLocked = ls?.isLocked === true;
              // Only show as active if route matches AND item is NOT locked
              const isActive = routeMatches && !isLocked;

              // Check if we're on the exact route (not a nested route)
              const isExactRoute =
                ls?.slug === "/" ? pathname === "/" : pathname === ls?.slug;

              // Get icon component or use provided icon
              const IconComponent = ls?.iconComponent;
              const iconColor = isLocked
                ? "#ffffff" // Always white for locked items
                : isActive
                  ? "#FEB5DF" // Pink for active unlocked items
                  : "#ffffff"; // White for inactive unlocked items

              // For locked items, use button to prevent navigation and top loader
              if (isLocked) {
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      // Call the callback to show upgrade modal
                      onLockedItemClick?.(ls);
                    }}
                    className="flex text-base font-normal font-ttCommons min-w-max relative group gap-4 items-center pl-[10px] pr-2 transition-all duration-200 text-white/30 opacity-50 cursor-pointer w-full text-left overflow-visible"
                    title={`🔒 Upgrade plan to access ${ls?.name}`}
                  >
                    <span className="text-white/30 transition-colors duration-200 relative shrink-0 inline-flex items-center justify-center">
                      {IconComponent ? (
                        <IconComponent color={iconColor} />
                      ) : (
                        ls?.icon
                      )}
                      {/* Lock icon for collapsed sidebar - positioned at top-right of icon */}
                      {!(width >= 769 && !isSidebarCompress) && (
                        <div className="absolute -top-1 -right-1 bg-black/90 rounded-full p-0.5 flex items-center justify-center z-10 border border-black/50">
                          <Lock className="w-2.5 h-2.5 text-white/80" />
                        </div>
                      )}
                    </span>
                    {width >= 769 && !isSidebarCompress && (
                      <span className="flex items-center gap-2">
                        {ls?.name}
                        <Lock className="w-3.5 h-3.5 text-white/30" />
                      </span>
                    )}
                  </button>
                );
              }

              // For unlocked items, use Link (or button if active on desktop and exact route)
              // Only prevent navigation if we're on the exact route (not nested)
              if (isActive && isExactRoute && width > 640) {
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      // Do nothing on desktop when clicking active item on exact route
                    }}
                    className={`flex text-base font-normal font-ttCommons min-w-max relative group cursor-pointer gap-4 items-center pl-[10px] overflow-hidden transition-all duration-200 text-primary border-l border-l-primary`}
                    title={ls?.name}
                  >
                    <span className="transition-colors duration-200 text-primary">
                      {IconComponent ? (
                        <IconComponent color={iconColor} />
                      ) : (
                        ls?.icon
                      )}
                    </span>
                    {width >= 769 && !isSidebarCompress && (
                      <span className="text-primary">{ls?.name}</span>
                    )}
                  </button>
                );
              }

              // For inactive items or active items on mobile, use Link
              return (
                <Link
                  href={ls?.slug}
                  key={index}
                  onClick={(e) => {
                    // If item is already active (mobile only), prevent navigation and close sidebar
                    if (isActive && width <= 640) {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleSidebar();
                      return;
                    }
                    // Normal navigation for inactive items
                    if (width <= 640) {
                      toggleSidebar();
                    }
                  }}
                  className={`flex text-base font-normal font-ttCommons min-w-max relative group cursor-pointer gap-4 items-center pl-[10px] overflow-hidden transition-all duration-200 ${
                    isActive
                      ? "text-primary border-l border-l-primary"
                      : "text-white hover:text-primary/80"
                  } `}
                  title={ls?.name}
                >
                  <span
                    className={`transition-colors duration-200 ${
                      isActive ? "text-primary" : "text-white"
                    }`}
                  >
                    {IconComponent ? (
                      <IconComponent color={iconColor} />
                    ) : (
                      ls?.icon
                    )}
                  </span>
                  {width >= 769 && !isSidebarCompress && (
                    <span className={isActive ? "text-primary" : "text-white"}>
                      {ls?.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSidebar;
