import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_ROUTES, USER_ROUTES } from "./src/lib/const/route.consts";
import { decryptData } from "./src/lib/utils";

// Decrypt function to check what's inside the session
function decryptSession(sessionCookie: string | undefined): any {
  if (!sessionCookie) {
    return null;
  }

  try {
    const COOKIE_SECRET = process.env.NEXT_PUBLIC_COOKIE_SECRET || "";
    if (!COOKIE_SECRET) {
      console.warn("COOKIE_SECRET is not set");
      return null;
    }

    const decrypted = decryptData(sessionCookie, COOKIE_SECRET);
    console.log("Decrypted session data:", decrypted);
    return decrypted;
  } catch (error) {
    console.error("Error decrypting session:", error);
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if current path is protected
  const isProtectedRoute = USER_ROUTES.some((route) => {
    // Exact match or starts with route (for child routes)
    return pathname === route || pathname.startsWith(route + "/");
  });
  const isAuthRoute = AUTH_ROUTES?.some((route) => pathname.startsWith(route));

  // Get session from cookie (using APP_KEY from authController)
  const APP_KEY = process.env.NEXT_PUBLIC_APP_KEY || "app_session";
  const sessionCookie = request.cookies.get(APP_KEY)?.value;

  // Decrypt and check session contents
  const decryptedSession = decryptSession(sessionCookie);
  const isValidSession =
    decryptedSession &&
    decryptedSession.isAuthenticated &&
    decryptedSession.accessToken;

  console.log("Session cookie:", sessionCookie);
  console.log("Decrypted session:", decryptedSession);
  console.log("Is valid session:", isValidSession);

  // Redirect logic
  if (isProtectedRoute && !isValidSession) {
    // User is not authenticated, redirect to sign-in
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthRoute && isValidSession) {
    // User is already authenticated, redirect to dashboard
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Allow the request to proceed
  return NextResponse.next();
}

// Configure which routes to run middleware on
export const config = {
  matcher: [
    //  * Match all request paths except for the ones starting with:
    //  * - api (API routes)
    //  * - _next/static (static files)
    //  * - _next/image (image optimization files)
    //  * - favicon.ico (favicon file)
    //  * - public folder
    //  */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|public).*)",
  ],
};
