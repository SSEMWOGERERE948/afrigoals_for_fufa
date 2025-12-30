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
import { useEffect, useMemo, useState } from "react";
import {
  getLeagueClubs,
  getLeagueStatistics,
  listMatches,
  getCurrentUser,
} from "@/core/service";
import type { Club, LeagueStatistics, Match } from "@/types/service";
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
    void loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Get current user to get league ID
      const userResponse = await getCurrentUser();
      const userLeagueId = userResponse?.league_id;

      if (!userLeagueId) {
        setError("No league assigned to your account");
        setLeagueId(null);
        setStats(null);
        setClubs([]);
        setMatches([]);
        return;
      }

      setLeagueId(userLeagueId);

      // Load data in parallel
      const [statsRes, clubsRes, matchesRes] = await Promise.all([
        getLeagueStatistics(userLeagueId).catch(() => null),
        getLeagueClubs(userLeagueId).catch(() => [] as Club[]),
        listMatches().catch(() => ({ success: false, data: [] })),
      ]);

      // Stats (keep your existing behavior: if it returns ApiResponse, read .data, else null)
      // If your getLeagueStatistics returns raw stats instead, change this accordingly.
      if (statsRes && typeof statsRes === "object" && "data" in statsRes) {
        // ApiResponse-like
        const r = statsRes as any;
        setStats(r?.data ?? null);
      } else {
        setStats((statsRes as unknown as LeagueStatistics) ?? null);
      }

      // ✅ Clubs: treat as raw Club[]
      setClubs(Array.isArray(clubsRes) ? clubsRes : []);

      // Matches: your listMatches seems to return ApiResponse-like
      if (matchesRes?.success && Array.isArray(matchesRes.data)) {
        setMatches(matchesRes.data);
      } else {
        setMatches([]);
      }
    } catch (e: any) {
      console.error("Failed to load dashboard data:", e);
      setError(e?.message || "Failed to load dashboard data");
      setStats(null);
      setClubs([]);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const clubsCount = clubs.length;

  const statCards = useMemo(
    () => [
      {
        title: "Clubs in League",
        value: clubsCount,
        icon: Building2,
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        description: "Active teams",
      },
      {
        title: "Total Players",
        value: stats?.player_count || 0,
        icon: Users,
        color: "text-green-500",
        bgColor: "bg-green-500/10",
        description: "Registered players",
      },
      {
        title: "User Count",
        value: stats?.user_count || 0,
        icon: Target,
        color: "text-purple-500",
        bgColor: "bg-purple-500/10",
        description: "Active users",
      },
      {
        title: "Country",
        // Your type says `country: number`; keeping it as-is.
        value: stats?.country || 0,
        icon: Trophy,
        color: "text-orange-500",
        bgColor: "bg-orange-500/10",
        description: "League region",
      },
    ],
    [clubsCount, stats],
  );

  const upcomingMatches = useMemo(() => {
    return matches
      .filter((m) => new Date(m.date) > new Date())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);
  }, [matches]);

  const recentMatches = useMemo(() => {
    return matches
      .filter(
        (m) =>
          new Date(m.date) <= new Date() &&
          (m.score_home !== null || m.score_away !== null),
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [matches]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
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
              Manage clubs, fixtures, and league operations
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => setShowAddClub(true)}
              className="bg-primary hover:bg-primary/90"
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

        {/* Error */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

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

          {/* Upcoming Fixtures */}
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

              {upcomingMatches.length > 0 ? (
                <div className="space-y-3">
                  {upcomingMatches.map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-lg border border-border hover:bg-muted/40 transition-colors"
                    >
                      <div className="flex justify-between text-sm">
                        <div className="font-medium">
                          Home #{m.home_club_id} vs Away #{m.away_club_id}
                        </div>
                        <div className="text-muted-foreground">
                          {new Date(m.date).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No upcoming fixtures</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Matches */}
        {recentMatches.length > 0 && (
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Recent Results
                </h2>
              </div>

              <div className="space-y-3">
                {recentMatches.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-lg border border-border"
                  >
                    <div className="flex justify-between text-sm">
                      <div className="font-medium">
                        Home #{m.home_club_id} {m.score_home ?? "-"} :{" "}
                        {m.score_away ?? "-"} Away #{m.away_club_id}
                      </div>
                      <div className="text-muted-foreground">
                        {new Date(m.date).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Dialogs */}
        {leagueId && (
          <>
            <AddClubDialog
              open={showAddClub}
              leagueId={leagueId}
              onClose={() => setShowAddClub(false)}
              onSuccess={() => {
                setShowAddClub(false);
                void loadDashboardData();
              }}
            />

            <CreateMatchDialog
              open={showCreateMatch}
              clubs={clubs}
              onClose={() => setShowCreateMatch(false)}
              onSuccess={() => {
                setShowCreateMatch(false);
                void loadDashboardData();
              }}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
