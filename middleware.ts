import { NextRequest, NextResponse } from "next/server";
import { readAdminToken } from "@/lib/admin-token";
import { canAccessPath } from "@/lib/admin-roles";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login page and OAuth callback through
  if (pathname.startsWith("/admin/login") || pathname.startsWith("/admin/auth")) {
    return NextResponse.next();
  }

  // Protect all other /admin/* routes
  const token = request.cookies.get("admin_token")?.value;
  const secret = process.env.ADMIN_SECRET;
  const claims = secret ? await readAdminToken(token, secret) : null;
  if (!claims) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Editors can't open owner-only pages (revenue, customers, settings).
  if (!canAccessPath(claims.role, pathname)) {
    return NextResponse.redirect(new URL("/admin?denied=1", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
