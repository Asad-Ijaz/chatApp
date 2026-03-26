import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decryptData } from "./src/lib/utils/utils";
import { APP_KEY, COOKIE_SECRET } from "./src/lib/utils/const";

export function middleware(request: NextRequest) {
  const cookies = request.cookies.get(APP_KEY || "app_session");
  let session: any = {};

  const PUBLIC_ROUTE = "/sign-in";
  if (cookies?.value) {
    try {
      session = decryptData(cookies.value || "", COOKIE_SECRET || "");
    } catch (error) {
      console.error("Error decrypting session data:", error);
      return NextResponse.redirect(new URL(PUBLIC_ROUTE, request.url));
    }
  }

  const { accessToken } = session || {};
  const { pathname } = request.nextUrl;

  // Admin app: Only sign-in is public, all other routes are protected

  const isPublicRoute = pathname === PUBLIC_ROUTE;

  // Redirect authenticated users away from sign-in page
  if (isPublicRoute && accessToken) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protect all non-public routes - redirect to sign-in if not authenticated
  if (!isPublicRoute && !accessToken) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Allow the request to proceed
  return NextResponse.next();
}

// Configure which routes to run middleware on
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|public).*)"],
};
