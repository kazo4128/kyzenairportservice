import { NextRequest, NextResponse } from "next/server";

/**
 * Proxy (Next.js 16 replacement for middleware).
 * Performs a lightweight cookie-existence check to redirect
 * unauthenticated visitors away from /admin/* routes.
 *
 * Full JWT validation happens in each API route handler via
 * getServerSession() — this is just the UX redirect layer.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow the login page and NextAuth API routes to pass through
  if (
    pathname.startsWith("/admin/login") ||
    pathname.startsWith("/api/auth")
  ) {
    return NextResponse.next();
  }

  // Protect all /admin/* routes
  if (pathname.startsWith("/admin")) {
    // next-auth stores its session in "next-auth.session-token"
    // (or "__Secure-next-auth.session-token" in production HTTPS)
    const sessionCookie =
      request.cookies.get("next-auth.session-token") ??
      request.cookies.get("__Secure-next-auth.session-token");

    if (!sessionCookie) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
