"use client";
import { Button } from "@repo/ui/components/ui/button";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import {
  MLPFullLogoIcon,
  NavBurgerIcon,
} from "@repo/ui/components/shared/icons";
import { useScrollThreshold } from "@repo/ui/lib/helperFunction";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import MobileDashboardSidebar from "@/components/shared/dashboardLayout/mobileDashboardSidebar";
import { useAuth } from "../../lib/hooks/authHook";
import AuthController from "../../controllers/authController";
import {
  navigateAndScrollToSection,
  scrollToSection,
} from "../../lib/utils/scrollUtils";

type NavigationProps = {
  onMenuClick?: () => void;
};

type NavigationItem = {
  slug: Route | string;
  name: string;
};

const navigationItems: NavigationItem[] = [
  { name: "Features", slug: "/#learning-strategies" },
  { name: "Pricing", slug: "/#pricing" },
  { name: "Blogs", slug: "/blogs" },
];

export function Navbar(
  { onMenuClick }: NavigationProps = { onMenuClick: () => {} }
) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const isScrolled = useScrollThreshold(108);
  const router = useRouter();
  const { user } = useAuth();
  console.log(user, "userisisisisi");

  // Check if session exists synchronously on mount
  const hasSession = useMemo(() => {
    if (typeof window === "undefined") return false;
    return !!AuthController.getSession()?.isAuthenticated;
  }, []);
  console.log(hasSession, "hasSession");
  useEffect(() => {
    setMounted(true);
  }, []);

  const isAuthReady = useMemo(() => {
    if (!mounted) return false;

    if (hasSession) {
      return user !== null;
    }

    return true;
  }, [mounted, hasSession, user]);
  return (
    <>
      <div
        className={`w-full 2xl:px-[50px] sm:px-[30px] px-4 sticky top-0 z-50 bg-[#FBF4E6] transition-shadow duration-300 ${
          isScrolled ? "shadow-pink-300 shadow-sm" : "shadow-none"
        }`}
      >
        <header className="  w-full  bg-[#FBF4E6] backdrop-blur supports-[backdrop-filter]:bg-[#FBF4E6/60">
          <div className=" mx-auto flex 2xl:h-[108px] sm:h-20 h-[68px]   items-center justify-between ">
            <div className="flex items-center lg:gap-[70px] justify-between gap-10 w-full">
              <Link href="/" className="md:block hidden">
                <MLPFullLogoIcon className="size-[100px] " />
              </Link>
              <button
                className="md:hidden block"
                onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              >
                <NavBurgerIcon className="md:hidden block" />
              </button>

              <div className="md:flex hidden items-center gap-2 max-w-max w-full">
                <nav className="items-center 2xl:gap-20 gap-10 flex justify-center">
                  {navigationItems.map((item) => {
                    const isActive = pathname === item.slug;
                    const isPricing = item.slug === "/#pricing";
                    const isFeatures = item.slug === "/#learning-strategies";

                    const handleClick = (
                      e: React.MouseEvent<HTMLAnchorElement>
                    ) => {
                      // Handle Pricing link
                      if (isPricing) {
                        e.preventDefault();
                        if (pathname === "/") {
                          // Already on home page, just scroll
                          scrollToSection("pricing", {
                            offsetTop: 130, // Account for navbar height
                          });
                        } else {
                          // Navigate to home page with hash, scroll will be handled by home page component
                          router.push("/#pricing");
                        }
                        return;
                      }

                      // Handle Features link
                      if (isFeatures) {
                        e.preventDefault();
                        if (pathname === "/") {
                          // Already on home page, just scroll
                          scrollToSection("learning-strategies", {
                            offsetTop: 130, // Account for navbar height
                          });
                        } else {
                          // Navigate to home page with hash and scroll
                          navigateAndScrollToSection(router, {
                            route: "/",
                            sectionId: "learning-strategies",
                            offsetTop: 130,
                          });
                        }
                        return;
                      }
                    };

                    // Determine the actual href
                    let href: string = item.slug as string;
                    if (isPricing || isFeatures) {
                      href = "/";
                    }

                    return (
                      <Link
                        className={` 2xl:text-lg !font-acorn text-base font-medium ${isActive ? "text-black" : "text-darkGrey"}`}
                        href={href as any}
                        onClick={handleClick}
                        key={item.slug}
                      >
                        {item.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>
              <div className="flex items-center gap-[10px] ">
                {!isAuthReady ? (
                  // Show placeholder with same width to prevent layout shift
                  <div className="w-[150px] h-[36px]" />
                ) : !user ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push("/sign-in")}
                    >
                      Login
                    </Button>
                    <Button
                      className="w-[150px]"
                      size="sm"
                      onClick={() => router.push("/sign-up")}
                    >
                      Create Account
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      className="w-[150px]"
                      size="sm"
                      onClick={() => router.push("/dashboard")}
                    >
                      Dashboard
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>
      </div>
      {isMobileSidebarOpen && (
        <MobileDashboardSidebar
          setIsMobileSidebarOpen={setIsMobileSidebarOpen}
          sideBarLinks={navigationItems}
          user={user}
          isOnBoarding={true}
        />
      )}
    </>
  );
}
