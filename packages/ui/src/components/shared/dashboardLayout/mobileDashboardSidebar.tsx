import {
  MLPDashboardIcon,
  MLPExamsIcon,
  MLPFlashCardIcon,
  MLPSettingIcon,
  MLPTestsIcon,
  MLPTumoursIcon,
  MLPWhiteLogoIcon,
} from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import React from "react";

// Simple scroll utility functions (to avoid importing from web app)
const scrollToSection = (
  sectionId: string,
  options: { offsetTop?: number } = {}
) => {
  const { offsetTop = 0 } = options;
  const element = document.getElementById(sectionId);
  if (element) {
    if (offsetTop > 0) {
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offsetTop;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    } else {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
};

const navigateAndScrollToSection = async (
  router: any,
  route: string,
  sectionId: string,
  offsetTop: number = 0
) => {
  const currentPath = window.location.pathname;
  if (currentPath === route) {
    setTimeout(() => {
      scrollToSection(sectionId, { offsetTop });
    }, 100);
  } else {
    router.push(`${route}#${sectionId}`);
    setTimeout(() => {
      scrollToSection(sectionId, { offsetTop });
    }, 300);
  }
};

const MobileDashboardSidebar = ({
  setIsMobileSidebarOpen,
  sideBarLinks,
  user,
  isOnBoarding,
  onLockedItemClick,
}: {
  setIsMobileSidebarOpen: (isOpen: boolean) => void;
  sideBarLinks?: any[];
  user?: boolean;
  isOnBoarding?: boolean;
  onLockedItemClick?: (link: any) => void;
}) => {
  const pathname = usePathname();
  const router = useRouter();
  interface SidebarLink {
    icon?: React.ReactElement;
    iconComponent?: React.ComponentType<{ color?: string }>;
    name: string;
    slug: string;
    isComingSoon: boolean;
    isLocked?: boolean;
  }
  const defaultSideBarLinks: SidebarLink[] = [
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
  ];
  const linksToRender = sideBarLinks || defaultSideBarLinks;
  return (
    <div className="fixed top-0 left-0 w-full flex items-center bg-black/50 min-h-screen z-50">
      <div className="bg-black max-w-[280px] w-full min-h-screen h-full">
        <div className=" p-5 border-b border-b-white/10 ">
          {/* <MLPCompleteLogo /> */}
          <MLPWhiteLogoIcon />
        </div>
        <div className="h-[calc(100vh-170px)] overflow-y-auto custom-scroll">
          <div
            id="sidebar"
            className="flex flex-col 2xl:gap-10 gap-6     p-5  overflow-y-auto custom-scroll "
          >
            {linksToRender?.map((ls, index) => {
              const isPricing = ls?.slug === "/#pricing";
              const isFeatures = ls?.slug === "/#learning-strategies";

              // Check if route matches (but only consider active if NOT locked)
              const routeMatches =
                ls?.slug === "/"
                  ? pathname === "/"
                  : pathname.startsWith(ls?.slug);
              const isLocked = ls?.isLocked === true;
              // Only show as active if route matches AND item is NOT locked
              const isActive = routeMatches && !isLocked;

              // Get icon component or use provided icon
              const IconComponent = ls?.iconComponent;
              const iconColor = isLocked
                ? "#ffffff" // Always white for locked items
                : isActive
                  ? "#FEB5DF" // Pink for active unlocked items
                  : "#ffffff"; // White for inactive unlocked items

              const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
                // If item is locked, prevent navigation and show upgrade modal
                if (isLocked) {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsMobileSidebarOpen(false);
                  if (onLockedItemClick) {
                    onLockedItemClick(ls);
                  }
                  return;
                }

                // If item is already active, just close sidebar and prevent navigation
                if (isActive && !isLocked) {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsMobileSidebarOpen(false);
                  return;
                }

                setIsMobileSidebarOpen(false);

                // Handle Pricing link
                if (isPricing) {
                  e.preventDefault();
                  e.stopPropagation();
                  if (pathname === "/") {
                    // Already on home page, scroll immediately
                    setTimeout(() => {
                      scrollToSection("pricing", { offsetTop: 130 });
                    }, 100);
                  } else {
                    // Navigate to home page with hash, scroll will be handled by home page component
                    router.push("/#pricing");
                  }
                  return;
                }

                // Handle Features link
                if (isFeatures) {
                  e.preventDefault();
                  e.stopPropagation();
                  if (pathname === "/") {
                    // Already on home page, scroll immediately
                    setTimeout(() => {
                      scrollToSection("learning-strategies", {
                        offsetTop: 130,
                      });
                    }, 100);
                  } else {
                    // Navigate to home page with hash and scroll
                    navigateAndScrollToSection(
                      router,
                      "/",
                      "learning-strategies",
                      130
                    );
                  }
                  return;
                }
              };

              // Determine the actual href
              let href: string = ls?.slug;
              if (isPricing || isFeatures) {
                href = "/";
              }

              return (
                <a
                  href={href}
                  key={index}
                  onClick={handleClick}
                  className={`flex text-base font-normal font-ttCommons min-w-max relative group cursor-pointer gap-4     items-center pl-[10px]      overflow-hidden    ${
                    isActive ? "text-primary   border-l-primary " : "text-white"
                  } `}
                >
                  <span
                    className={`${isActive ? "text-primary" : "text-white"}`}
                  >
                    {IconComponent ? (
                      <IconComponent color={iconColor} />
                    ) : (
                      ls?.icon
                    )}
                  </span>
                  <span>{ls?.name}</span>
                </a>
              );
            })}
          </div>

          {isOnBoarding &&
            (!user ? (
              <div className="flex flex-col gap-2 p-5">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full! text-white "
                  onClick={() => router.push("/sign-in")}
                >
                  Login
                </Button>
                <Button
                  className="w-full! text-white "
                  size="sm"
                  variant="outline"
                  onClick={() => router.push("/sign-up")}
                >
                  Create Account
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 p-5">
                <Button
                  className="w-full! text-white "
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                >
                  Dashboard
                </Button>
              </div>
            ))}
        </div>
      </div>
      <div
        className="flex-1 w-full min-h-screen h-full"
        onClick={() => setIsMobileSidebarOpen(false)}
      ></div>
    </div>
  );
};

export default MobileDashboardSidebar;
