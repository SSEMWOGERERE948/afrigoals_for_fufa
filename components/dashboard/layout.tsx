"use client";

import { ReactNode, useEffect, useState } from "react";
import { Sidebar } from "./sidebar";
import { DashboardHeader } from "./header";
import { useRouter, usePathname } from "next/navigation";
import { getCurrentUser } from "@/core/service";
import { User } from "@/types/service";
import { Loader2 } from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const response = await getCurrentUser();
      setUser(response);
      // Redirect to appropriate dashboard based on role
      if (response.role === "afrigoals_admin" && !pathname.includes("/admin")) {
        router.push("/dashboard/admin");
      } else if (
        response.role === "league" &&
        !pathname.includes("/league-manager")
      ) {
        router.push("/dashboard/league-manager");
      } else if (
        response.role === "club_manager" &&
        !pathname.includes("/club-manager")
      ) {
        router.push("/dashboard/club-manager");
      }
    } catch (error) {
      console.error("Failed to load user:", error);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <div className="w-64 flex-shrink-0 border-r border-border">
        <Sidebar role={user.role} />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader user={user} onSignOut={handleSignOut} />
        <main className="flex-1 overflow-y-auto p-6 bg-muted/20">
          {children}
        </main>
      </div>
    </div>
  );
}
