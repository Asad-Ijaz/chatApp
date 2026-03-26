"use client";

import { lazy, Suspense, useEffect, useMemo, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import SplashLoader from "@/components/shared/splashLoader";
import AuthController from "../../controllers/authController";
import { useAuth } from "../../lib/hooks/authHook";
import { AUTH_ROUTES, USER_ROUTES } from "../../lib/const/route.consts";
import { setRouterInstance } from "../../lib/config/api.confi";
import { consumePostAuthRedirect } from "../../lib/utils/redirectUtils";

const DashboardLayout = lazy(() => import("./protectedLayout"));
const PublicLayout = lazy(() => import("./authLayout"));

const toastProps = {
  position: "top-right" as const,
  autoClose: 4000,
  hideProgressBar: true,
  newestOnTop: true,
  closeOnClick: true,
  rtl: false,
  style: { zIndex: 999999999999999 },
  pauseOnFocusLoss: true,
  draggable: true,
  pauseOnHover: true,
};

const PUBLIC_ROUTES = [
  "/",
  "/policy",
  "/about",
  "/features",
  "/pricing",
  "/blogs",
  
];

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, handleSyncProfile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const hasCheckedRedirect = useRef(false);

  useEffect(() => {
    setMounted(true);
    const session = AuthController.getSession();
    if (session) {
      AuthController.restoreSession();
      // Sync profile from server if user is authenticated
      if (session?.isAuthenticated) {
        handleSyncProfile();
        
        // Check for stored redirect URL (from plan button click before login)
        // This handles Google OAuth flow where we can't check in the callback
        if (!hasCheckedRedirect.current) {
          hasCheckedRedirect.current = true;
          const redirectUrl = consumePostAuthRedirect();
          if (redirectUrl && pathname === "/dashboard") {
            console.log("Post-auth redirect found, navigating to:", redirectUrl);
            router.push(redirectUrl);
          }
        }
      }
    }
    // Set router instance for use in interceptors
    setRouterInstance(router);
  }, [router, handleSyncProfile, pathname]);

  const isAuthenticated = useMemo(() => {
    if (user) return true;
    if (user === null || !mounted) return false;
    return !!AuthController.getSession()?.user;
  }, [user, mounted]);

  const isProtectedRoute = useMemo(
    () =>
      pathname &&
      USER_ROUTES?.some((r) => pathname === r || pathname.startsWith(r + "/")),
    [pathname]
  );
  const isAuthRoute = useMemo(
    () => pathname && AUTH_ROUTES?.some((r) => pathname.startsWith(r)),
    [pathname]
  );
  const hasRouteMismatch = useMemo(
    () =>
      mounted &&
      pathname &&
      ((isAuthenticated && isAuthRoute) ||
        (!isAuthenticated && isProtectedRoute)),
    [mounted, pathname, isAuthenticated, isAuthRoute, isProtectedRoute]
  );
  const AppLayout = useMemo(
    () => (isAuthenticated ? DashboardLayout : PublicLayout),
    [isAuthenticated]
  );

  if (pathname && PUBLIC_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"))) {
    return (
      <>
        <ToastContainer {...toastProps} />
        {children}
      </>
    );
  }

  if (!mounted || !pathname || hasRouteMismatch) {
    return <SplashLoader />;
  }

  return (
    <>
      <ToastContainer {...toastProps} />
      <Suspense fallback={<SplashLoader />}>
        <AppLayout key={`${isAuthenticated ? "auth" : "public"}-${pathname}`}>
          {children}
        </AppLayout>
      </Suspense>
    </>
  );
};

export default AppProvider;
