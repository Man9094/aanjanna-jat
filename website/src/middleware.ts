import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Lightweight, Edge-safe middleware to guard /admin routes.
 *
 * 1. Makes /admin the permanent admin login entry point.
 * 2. Unauthenticated visitors opening /admin see the admin login page directly.
 * 3. Unauthenticated requests to protected admin sub-routes (/admin/members, etc.)
 *    are redirected to /admin.
 * 4. Authoritative authentication & role verification is strictly enforced
 *    server-side on every backend API request and Server Component.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only protect /admin routes
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // Normalize legacy /admin/login to permanent /admin entry point
  if (pathname === "/admin/login") {
    const adminUrl = new URL("/admin", req.url);
    const callbackUrl = req.nextUrl.searchParams.get("callbackUrl");
    if (callbackUrl) {
      adminUrl.searchParams.set("callbackUrl", callbackUrl);
    }
    return NextResponse.redirect(adminUrl);
  }

  // Allow /admin itself through — page.tsx will render the AdminLoginForm if unauthenticated,
  // or the full AdminDashboard if authenticated.
  if (pathname === "/admin") {
    const response = NextResponse.next();
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    response.headers.set(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()"
    );
    return response;
  }

  // For protected sub-routes (/admin/members, /admin/settings, /admin/directory, etc.),
  // check for the presence of the admin_session cookie. If missing, redirect to /admin.
  const sessionToken = req.cookies.get("admin_session")?.value;

  if (!sessionToken) {
    const loginUrl = new URL("/admin", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Attach security headers for admin pages
  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
