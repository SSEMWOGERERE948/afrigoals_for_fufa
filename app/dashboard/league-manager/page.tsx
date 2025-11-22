"use client";

import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  CalendarDays,
  TrendingUp,
  Users,
  Plus,
  Trophy,
  Clock,
  AlertCircle,
  Crown,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getLeagueClubs,
  getLeagueStatistics,
  listMatches,
  getCurrentUser,
} from "@/core/service";
import { Club, LeagueStatistics, Match } from "@/types/service";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AddClubDialog } from "@/components/dialogs/add-club-dialog";
import { CreateMatchDialog } from "@/components/dialogs/create-match-dialog";
import Link from "next/link";

export default function LeagueManagerDashboard() {
  const [stats, setStats] = useState<LeagueStatistics | null>(null);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddClub, setShowAddClub] = useState(false);
  const [showCreateMatch, setShowCreateMatch] = useState(false);
  const [leagueId, setLeagueId] = useState<number | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setError(null);

      // Get current user to get league ID
      const userResponse = await getCurrentUser();

      const userId = userResponse.league_id;
      if (!userId) {
        setError("No league assigned to your account");
        setLoading(false);
        return;
      }

      setLeagueId(userId);

      // Load league data in parallel
      const [statsRes, clubsRes, matchesRes] = await Promise.all([
        getLeagueStatistics(userId).catch(() => ({
          success: false,
          data: null,
        })),
        getLeagueClubs(userId).catch(() => ({ success: false, data: [] })),
        listMatches().catch(() => ({ success: false, data: [] })),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (clubsRes) setClubs(clubsRes as Club[]);
      if (matchesRes.success) setMatches(matchesRes.data);
    } catch (error: any) {
      console.error("Failed to load dashboard data:", error);
      setError(error.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Clubs in League",
      value: stats?.club_count || 0,
      icon: Building2,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      description: "Active teams",
    },
    {
      title: "Total Players",
      value: stats?.player_count || 0,
      icon: CalendarDays,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      description: "Fixtures played",
    },
    {
      title: "User Count",
      value: stats?.user_count || 0,
      icon: Target,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      description: "Goals scored",
    },
    {
      title: "Country",
      value: stats?.country || 0,
      icon: Users,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      description: "Registered players",
    },
  ];

  const upcomingMatches = matches
    .filter((m) => new Date(m.Date) > new Date())
    .sort((a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime())
    .slice(0, 5);

  const recentMatches = matches
    .filter(
      (m) =>
        new Date(m.Date) <= new Date() &&
        (m.ScoreHome !== null || m.ScoreAway !== null),
    )
    .sort((a, b) => new Date(b.Date).getTime() - new Date(a.Date).getTime())
    .slice(0, 5);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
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
              League Manager Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage your league fixtures, teams, and standings
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowAddClub(true)}
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Club
            </Button>
            <Button
              onClick={() => setShowCreateMatch(true)}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Schedule Match
            </Button>
          </div>
        </div>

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
                  </div>
                  <div className="text-3xl font-bold mb-1">{stat.value}</div>
                  <div className="text-muted-foreground text-sm mb-1">
                    {stat.title}
                  </div>
                  <div className="text-xs text-muted-foreground/60">
                    {stat.description}
                  </div>
                </div>
                <div
                  className={`absolute bottom-0 left-0 right-0 h-1 ${stat.bgColor}`}
                />
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* League Standings */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  League Standings
                </h2>
                <Link href="/dashboard/league-manager/clubs">
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              </div>

              {clubs.length > 0 ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-2 text-xs text-muted-foreground border-b border-border pb-2 px-3">
                    <div className="col-span-1">#</div>
                    <div className="col-span-6">Team</div>
                    <div className="col-span-2 text-center">Played</div>
                    <div className="col-span-3 text-center">Points</div>
                  </div>
                  {clubs.slice(0, 8).map((club, i) => (
                    <div
                      key={club.id}
                      className="grid grid-cols-12 gap-2 items-center p-3 rounded-lg hover:bg-muted/40 transition-colors"
                    >
                      <div className="col-span-1">
                        <div
                          className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                            i === 0
                              ? "bg-yellow-500/20 text-yellow-500"
                              : i === 1
                                ? "bg-gray-400/20 text-gray-400"
                                : i === 2
                                  ? "bg-orange-500/20 text-orange-500"
                                  : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {i + 1}
                        </div>
                      </div>
                      <div className="col-span-6 font-medium flex items-center gap-2">
                        {i < 3 && <Crown className="w-3 h-3 text-yellow-500" />}
                        {club.name}
                      </div>
                      <div className="col-span-2 text-center text-muted-foreground">
                        {Math.floor(Math.random() * 20)}
                      </div>
                      <div className="col-span-3 text-center font-bold">
                        {Math.floor(Math.random() * 50)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-2">No clubs in your league yet</p>
                  <Button onClick={() => setShowAddClub(true)} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Club
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Upcoming Matches */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Upcoming Fixtures
                </h2>
                <Link href="/dashboard/league-manager/fixtures">
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              </div>

              <div className="space-y-3">
                {upcomingMatches.length > 0 ? (
                  upcomingMatches.map((match) => {
                    const daysUntil = Math.ceil(
                      (new Date(match.Date).getTime() - new Date().getTime()) /
                        (1000 * 60 * 60 * 24),
                    );
                    return (
                      <div
                        key={match.ID}
                        className="p-4 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors border border-border"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs text-muted-foreground">
                            {new Date(match.Date).toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                            {daysUntil === 0
                              ? "Today"
                              : daysUntil === 1
                                ? "Tomorrow"
                                : `${daysUntil} days`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium flex-1">Home Team</span>
                          <span className="px-4 text-muted-foreground font-bold">
                            VS
                          </span>
                          <span className="font-medium flex-1 text-right">
                            Away Team
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="mb-2">No upcoming matches scheduled</p>
                    <Button onClick={() => setShowCreateMatch(true)} size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Schedule Match
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Results & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Results */}
          <Card className="lg:col-span-2 border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  Recent Results
                </h2>
              </div>

              <div className="space-y-3">
                {recentMatches.length > 0 ? (
                  recentMatches.map((match) => (
                    <div
                      key={match.ID}
                      className="p-4 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(match.Date).toLocaleDateString()}
                        </span>
                        <span className="text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-500">
                          Final
                        </span>
                      </div>
                      <div className="grid grid-cols-7 gap-2 items-center">
                        <div className="col-span-3 text-sm font-medium">
                          Home Team
                        </div>
                        <div className="col-span-1 text-center">
                          <div className="flex items-center justify-center gap-1 font-bold">
                            <span>{match.ScoreHome ?? 0}</span>
                            <span className="text-muted-foreground">-</span>
                            <span>{match.ScoreAway ?? 0}</span>
                          </div>
                        </div>
                        <div className="col-span-3 text-sm font-medium text-right">
                          Away Team
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No recent results available
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start h-auto py-3"
                  onClick={() => setShowCreateMatch(true)}
                >
                  <CalendarDays className="w-4 h-4 mr-3" />
                  Schedule New Match
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start h-auto py-3"
                  onClick={() => setShowAddClub(true)}
                >
                  <Building2 className="w-4 h-4 mr-3" />
                  Invite Club to League
                </Button>
                <Link href="/dashboard/league-manager/fixtures">
                  <Button
                    variant="outline"
                    className="w-full justify-start h-auto py-3"
                  >
                    <Trophy className="w-4 h-4 mr-3" />
                    Update Match Results
                  </Button>
                </Link>
                <Link href="/dashboard/league-manager/stats">
                  <Button
                    variant="outline"
                    className="w-full justify-start h-auto py-3"
                  >
                    <TrendingUp className="w-4 h-4 mr-3" />
                    View Statistics
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Dialogs */}
      {leagueId && (
        <>
          <AddClubDialog
            open={showAddClub}
            leagueId={leagueId}
            onClose={() => setShowAddClub(false)}
            onSuccess={() => {
              setShowAddClub(false);
              loadDashboardData();
            }}
          />

          <CreateMatchDialog
            open={showCreateMatch}
            clubs={clubs}
            onClose={() => setShowCreateMatch(false)}
            onSuccess={() => {
              setShowCreateMatch(false);
              loadDashboardData();
            }}
          />
        </>
      )}
    </DashboardLayout>
  );
}
