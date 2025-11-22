import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mapping roles → allowed route prefix
const rolePaths: Record<string, string> = {
  afrigoals_admin: "/admin",
  league: "/league-manager",
  club_manager: "/club-manager",
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public / unauth routes
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname === "/" ||
    pathname.startsWith("/public")
  ) {
    return NextResponse.next();
  }

  // Read role directly from the cookie
  const role = req.cookies.get("role")?.value;

  // If no role → unauthorized → send to login
  if (!role) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const allowedPrefix = rolePaths[role];

  // If role is invalid or unknown
  if (!allowedPrefix) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Enforce role-based page access
  if (!pathname.startsWith(allowedPrefix)) {
    // redirect user to THEIR correct area
    return NextResponse.redirect(new URL(allowedPrefix, req.url));
  }

  // All good → allow request
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/league-manager/:path*",
    "/club-manager/:path*",
    "/dashboard/:path*",
    "/protected/:path*",
  ],
};
