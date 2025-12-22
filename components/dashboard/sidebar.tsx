"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import {
  Home,
  Trophy,
  Users,
  CalendarDays,
  BarChart3,
  Newspaper,
  Settings,
  Shield,
  Building2,
  Video,
} from "lucide-react";
import { UserRole } from "@/types/service";

interface SidebarProps {
  role: UserRole;
}

type MatchMode = "exact" | "prefix";
type NavHref = string | ((clubId: number) => string);

type NavItem = {
  name: string;
  href: NavHref;
  icon: LucideIcon;
  match?: MatchMode;
};

function getClubIdFromLocalStorage(): number | null {
  try {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;

    const user = JSON.parse(userStr);
    const raw = user?.club_id ?? user?.ClubID ?? user?.clubId;
    const clubId = Number(raw);

    if (!Number.isFinite(clubId) || clubId <= 0) return null;
    return clubId;
  } catch {
    return null;
  }
}

const roleNavigation: Record<UserRole, NavItem[]> = {
  afrigoals_admin: [
    { name: "Dashboard", href: "/dashboard/admin", icon: Home, match: "exact" },
    {
      name: "Leagues",
      href: "/dashboard/admin/leagues",
      icon: Trophy,
      match: "prefix",
    },
    {
      name: "Clubs",
      href: "/dashboard/admin/clubs",
      icon: Building2,
      match: "prefix",
    },
    {
      name: "Users",
      href: "/dashboard/admin/users",
      icon: Users,
      match: "prefix",
    },
    {
      name: "News Management",
      href: "/dashboard/admin/news",
      icon: Newspaper,
      match: "prefix",
    },
    {
      name: "Settings",
      href: "/dashboard/admin/settings",
      icon: Settings,
      match: "prefix",
    },
  ],
  league: [
    {
      name: "Dashboard",
      href: "/dashboard/league-manager",
      icon: Home,
      match: "exact",
    },
    {
      name: "My League",
      href: "/dashboard/league-manager/league",
      icon: Trophy,
      match: "prefix",
    },
    {
      name: "Clubs",
      href: "/dashboard/league-manager/clubs",
      icon: Building2,
      match: "prefix",
    },
    {
      name: "Fixtures",
      href: "/dashboard/league-manager/fixtures",
      icon: CalendarDays,
      match: "prefix",
    },
    {
      name: "Statistics",
      href: "/dashboard/league-manager/stats",
      icon: BarChart3,
      match: "prefix",
    },
    {
      name: "Settings",
      href: "/dashboard/league-manager/settings",
      icon: Settings,
      match: "prefix",
    },
  ],
  club_manager: [
    {
      name: "Dashboard",
      href: "/dashboard/club-manager",
      icon: Home,
      match: "exact",
    },
    {
      name: "My Club",
      href: "/dashboard/club-manager/club",
      icon: Building2,
      match: "prefix",
    },
    {
      name: "Players",
      href: (clubId: number) => `/dashboard/club-manager/players/${clubId}`,
      icon: Users,
      match: "prefix",
    },
    {
      name: "Matches",
      href: "/dashboard/club-manager/matches",
      icon: CalendarDays,
      match: "prefix",
    },
    {
      name: "Videos",
      href: "/dashboard/club-manager/videos",
      icon: Video,
      match: "prefix",
    },
    {
      name: "Statistics",
      href: "/dashboard/club-manager/stats",
      icon: BarChart3,
      match: "prefix",
    },
    {
      name: "Settings",
      href: "/dashboard/club-manager/settings",
      icon: Settings,
      match: "prefix",
    },
  ],
};

function isActiveRoute(
  pathname: string,
  href: string,
  match: MatchMode = "prefix",
) {
  if (match === "exact") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/");
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  // ✅ Load clubId on mount (client-only)
  const [clubId, setClubId] = useState<number | null>(null);

  const navigation = roleNavigation[role] || roleNavigation.club_manager;

  useEffect(() => {
    if (role === "club_manager") {
      setClubId(getClubIdFromLocalStorage());
    } else {
      setClubId(null);
    }
  }, [role]);

  const getRoleLabel = (r: UserRole) => {
    const labels: Record<UserRole, string> = {
      afrigoals_admin: "Admin",
      league: "League Manager",
      club_manager: "Club Manager",
    };
    return labels[r] || "User";
  };

  const resolveHref = (href: NavHref): string | null => {
    if (typeof href === "function") {
      if (!clubId) return null;
      return href(clubId);
    }
    return href;
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-primary via-primary/90 to-primary shadow-2xl">
      <div className="p-6 border-b border-white/10 backdrop-blur-sm">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="relative">
            <div className="absolute inset-0 bg-white rounded-xl blur-md opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-lg">
              <span className="text-primary font-extrabold text-2xl">A</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold text-white">AFRIGOALS</span>
            <span className="text-xs text-white/70 font-medium tracking-wide">
              Dashboard
            </span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon;
          const href = resolveHref(item.href);
          const disabled = typeof item.href === "function" && !clubId;
          const active = href
            ? isActiveRoute(pathname, href, item.match ?? "prefix")
            : false;

          // ✅ If dynamic route and clubId isn't ready, render disabled item (no weird navigation)
          if (disabled) {
            return (
              <button
                key={item.name}
                type="button"
                className={cn(
                  "group w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 relative overflow-hidden",
                  "text-white/50 bg-white/5 cursor-not-allowed",
                )}
                aria-disabled="true"
                title="Club ID not available yet"
              >
                <Icon size={20} className="transition-transform" />
                <span className="font-semibold">{item.name}</span>
              </button>
            );
          }

          return (
            <Link
              key={item.name}
              href={href!}
              className={cn(
                "group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 relative overflow-hidden",
                active
                  ? "bg-white text-primary shadow-lg"
                  : "text-white/90 hover:bg-white/10 hover:text-white backdrop-blur-sm",
              )}
            >
              {active && <div className="absolute inset-0 bg-white" />}
              <Icon
                size={20}
                className={cn(
                  "relative z-10 transition-transform group-hover:scale-110",
                  active ? "text-primary" : "text-white/90",
                )}
              />
              <span
                className={cn(
                  "relative z-10 font-semibold",
                  active ? "text-primary" : "text-white/90",
                )}
              >
                {item.name}
              </span>
              {active && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-l-full" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 backdrop-blur-sm">
        <div className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Shield size={20} className="text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-white font-semibold text-sm">
              {getRoleLabel(role)}
            </span>
            <span className="text-white/70 text-xs">Active Session</span>
          </div>
        </div>
      </div>
    </div>
  );
}
