"use client";

import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Building2,
  Users,
  Shield,
  Plus,
  Activity,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Globe,
  UserCog,
  Settings,
} from "lucide-react";
import { useEffect, useState } from "react";
import { listLeagues, listClubs, listUsers } from "@/core/service";
import { League, Club, User } from "@/types/service";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CreateLeagueDialog } from "@/components/dialogs/create-league-dialog";
import { CreateClubDialog } from "@/components/dialogs/create-club-dialog";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface SystemStats {
  totalLeagues: number;
  totalClubs: number;
  totalUsers: number;
  activeUsers: number;
  clubManagers: number;
  leagueAdmins: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<SystemStats>({
    totalLeagues: 0,
    totalClubs: 0,
    totalUsers: 0,
    activeUsers: 0,
    clubManagers: 0,
    leagueAdmins: 0,
  });
  const [leagues, setLeagues] = useState<League[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateLeague, setShowCreateLeague] = useState(false);
  const [showCreateClub, setShowCreateClub] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setError(null);

      // Load all data in parallel
      const [leaguesRes, clubsRes, usersRes] = await Promise.all([
        listLeagues().catch(() => ({ success: false, data: [] })),
        listClubs().catch(() => ({ success: false, data: [] })),
        listUsers().catch(() => ({ success: false, data: [] })),
      ]);

      if (leaguesRes.success) setLeagues(leaguesRes.data);
      if (clubsRes) setClubs(clubsRes as Club[]);
      if (usersRes.success) setUsers(usersRes.data);

      // Calculate stats
      const clubManagers = usersRes.success
        ? usersRes.data.filter((u: User) => u.role === "club_manager").length
        : 0;
      const leagueAdmins = usersRes.success
        ? usersRes.data.filter((u: User) => u.role === "league").length
        : 0;

      setStats({
        totalLeagues: leaguesRes.success ? leaguesRes.data.length : 0,
        totalClubs: clubsRes ? (clubsRes as Club[]).length : 0,
        totalUsers: usersRes.success ? usersRes.data.length : 0,
        activeUsers: usersRes.success ? usersRes.data.length : 0,
        clubManagers,
        leagueAdmins,
      });
    } catch (error: any) {
      console.error("Failed to load dashboard data:", error);
      setError(error.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Leagues",
      value: stats.totalLeagues,
      icon: Trophy,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      description: "Active competitions",
      trend: "+2 this month",
    },
    {
      title: "Total Clubs",
      value: stats.totalClubs,
      icon: Building2,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      description: "Registered teams",
      trend: "+5 this month",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      description: "Platform members",
      trend: `${stats.activeUsers} active`,
    },
    {
      title: "System Health",
      value: "99.9%",
      icon: Activity,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      description: "Uptime",
      trend: "All systems operational",
    },
  ];

  const recentLeagues = leagues.slice(0, 5);
  const recentClubs = clubs.slice(0, 5);
  const recentUsers = users.slice(0, 5);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={loadDashboardData} className="mt-4">
          Try Again
        </Button>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent mb-2">
              System Administration
            </h1>
            <p className="text-muted-foreground">
              Manage all aspects of the Afrigoals platform
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowCreateLeague(true)}
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create League
            </Button>
            <Button
              onClick={() => setShowCreateClub(true)}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Club
            </Button>
          </div>
        </div>

        {/* System Status Banner */}
        <Card className="border-green-500/20 bg-green-500/5">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <div className="font-semibold">All Systems Operational</div>
                <div className="text-sm text-muted-foreground">
                  Last checked: {new Date().toLocaleTimeString()}
                </div>
              </div>
            </div>
            <Badge
              variant="outline"
              className="bg-green-500/10 text-green-500 border-green-500/20"
            >
              Healthy
            </Badge>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card
                key={stat.title}
                className="relative overflow-hidden border-border bg-card hover:shadow-lg transition-all duration-300 group"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`p-3 rounded-xl ${stat.bgColor} group-hover:scale-110 transition-transform`}
                    >
                      <Icon className={`${stat.color} w-6 h-6`} />
                    </div>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="text-3xl font-bold mb-1">{stat.value}</div>
                  <div className="text-muted-foreground text-sm mb-2">
                    {stat.title}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground/60">
                      {stat.description}
                    </div>
                    <div className="text-xs text-green-500 font-medium">
                      {stat.trend}
                    </div>
                  </div>
                </div>
                <div
                  className={`absolute bottom-0 left-0 right-0 h-1 ${stat.bgColor}`}
                />
              </Card>
            );
          })}
        </div>

        {/* User Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <UserCog className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.clubManagers}</div>
                  <div className="text-sm text-muted-foreground">
                    Club Managers
                  </div>
                </div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{
                    width: `${(stats.clubManagers / stats.totalUsers) * 100}%`,
                  }}
                />
              </div>
            </div>
          </Card>

          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.leagueAdmins}</div>
                  <div className="text-sm text-muted-foreground">
                    League Admins
                  </div>
                </div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full transition-all"
                  style={{
                    width: `${(stats.leagueAdmins / stats.totalUsers) * 100}%`,
                  }}
                />
              </div>
            </div>
          </Card>

          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.activeUsers}</div>
                  <div className="text-sm text-muted-foreground">
                    Active Users
                  </div>
                </div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{
                    width: `${(stats.activeUsers / stats.totalUsers) * 100}%`,
                  }}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Leagues */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-blue-500" />
                  Recent Leagues
                </h2>
                <Link href="/admin/leagues">
                  <Button variant="ghost" size="sm">
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {recentLeagues.length > 0 ? (
                  recentLeagues.map((league) => (
                    <div
                      key={league.ID}
                      className="flex items-center justify-between p-3 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                          <Trophy className="w-4 h-4 text-blue-500" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">
                            {league.Name}
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            {league.Country}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No leagues yet
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Clubs */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-green-500" />
                  Recent Clubs
                </h2>
                <Link href="/admin/clubs">
                  <Button variant="ghost" size="sm">
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {recentClubs.length > 0 ? (
                  recentClubs.map((club) => (
                    <div
                      key={club.id}
                      className="flex items-center justify-between p-3 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                          <Building2 className="w-4 h-4 text-green-500" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{club.name}</div>
                          <div className="text-xs text-muted-foreground">
                            ID: {club.id}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No clubs yet
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Users */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5 text-purple-500" />
                  Recent Users
                </h2>
                <Link href="/admin/users">
                  <Button variant="ghost" size="sm">
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {recentUsers.length > 0 ? (
                  recentUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-xs font-bold text-purple-500">
                          {user.email.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-sm">
                            {user.email}
                          </div>
                          <Badge
                            variant="outline"
                            className="text-xs capitalize"
                          >
                            {user.role.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No users yet
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-border bg-card">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
                onClick={() => setShowCreateLeague(true)}
              >
                <Trophy className="w-5 h-5" />
                <span>Create League</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
                onClick={() => setShowCreateClub(true)}
              >
                <Building2 className="w-5 h-5" />
                <span>Create Club</span>
              </Button>
              <Link href="/admin/users">
                <Button
                  variant="outline"
                  className="w-full h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
                >
                  <Users className="w-5 h-5" />
                  <span>Manage Users</span>
                </Button>
              </Link>
              <Link href="/admin/settings">
                <Button
                  variant="outline"
                  className="w-full h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
                >
                  <Settings className="w-5 h-5" />
                  <span>System Settings</span>
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>

      {/* Dialogs */}
      <CreateLeagueDialog
        open={showCreateLeague}
        onClose={() => setShowCreateLeague(false)}
        onSuccess={() => {
          setShowCreateLeague(false);
          loadDashboardData();
        }}
      />

      <CreateClubDialog
        open={showCreateClub}
        onClose={() => setShowCreateClub(false)}
        onSuccess={() => {
          setShowCreateClub(false);
          loadDashboardData();
        }}
      />
    </DashboardLayout>
  );
}
