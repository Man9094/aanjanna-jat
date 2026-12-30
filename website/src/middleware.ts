import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Lightweight, Edge-safe middleware to guard /admin routes.
 *
 * 1. Allows /admin/login through cleanly without redirect loops.
 * 2. Redirects unauthenticated visitors on /admin and /admin/* to /admin/login.
 * 3. Authoritative authentication & role verification is strictly enforced
 *    server-side on every backend API request and Protected Server Component.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const securityHeaders = (response: NextResponse) => {
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    response.headers.set(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()"
    );
    return response;
  };

  // Allow login page through directly
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return securityHeaders(NextResponse.next());
  }

  // Require admin_session cookie presence before hitting protected admin routes
  const sessionToken = req.cookies.get("admin_session")?.value;

  if (!sessionToken) {
    const loginUrl = new URL("/admin/login", req.url);
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("callbackUrl", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return securityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/admin/:path*"],
};
