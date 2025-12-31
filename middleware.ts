import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ✅ Map exact roles from backend
const rolePaths: Record<string, string> = {
  afrigoals_admin: "/dashboard/admin",
  league: "/dashboard/league-manager",
  league_manager: "/dashboard/league-manager",
  club_manager: "/dashboard/club-manager",
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public routes
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/about") ||
    pathname.startsWith("/features") ||
    pathname.startsWith("/news") ||
    pathname === "/" ||
    pathname.startsWith("/public") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api")
  ) {
    return NextResponse.next();
  }

  // Read role from cookie
  const role = req.cookies.get("role")?.value;

  console.log("Middleware - pathname:", pathname);
  console.log("Middleware - role from cookie:", role);

  // If no role → unauthorized → send to login
  if (!role) {
    console.log("No role cookie found, redirecting to login");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const allowedPrefix = rolePaths[role];

  console.log("Middleware - allowed prefix:", allowedPrefix);

  // If role is invalid or unknown
  if (!allowedPrefix) {
    console.log(`Invalid role: ${role}, redirecting to login`);
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Allow access to any sub-route under the allowed prefix
  if (!pathname.startsWith(allowedPrefix)) {
    console.log(
      `Role ${role} attempting to access ${pathname}, redirecting to ${allowedPrefix}`,
    );
    return NextResponse.redirect(new URL(allowedPrefix, req.url));
  }

  console.log("Middleware - access granted");
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/players/:path*"],
};
