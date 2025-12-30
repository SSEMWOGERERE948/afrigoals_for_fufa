"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import AddPlayerDialog from "@/components/dialogs/add-player-dialog";

import {
  Users,
  CalendarDays,
  Trophy,
  TrendingUp,
  Plus,
  Upload,
  Settings as SettingsIcon,
} from "lucide-react";

import type { Club, Player, Match, ClubStatistics } from "@/types/service";
import { getMatchesByClub, getClubStatistics } from "@/core/service";

// ✅ matches your API response: { club: {...} }
type ClubApiResponse = {
  club: {
    id: number;
    leagues: any[];
    name: string;
    players: Player[];
    uuid: string;
  };
};

async function fetchClubFromApi(clubId: number): Promise<ClubApiResponse> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const res = await fetch(`http://localhost:6767/api/v1/clubs/${clubId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Failed to fetch club. Status=${res.status}. Body=${txt}`);
  }

  return (await res.json()) as ClubApiResponse;
}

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

export default function ClubManagerDashboard() {
  const [stats, setStats] = useState<ClubStatistics | null>(null);
  const [clubName, setClubName] = useState<string>("");
  const [clubId, setClubId] = useState<number | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddPlayer, setShowAddPlayer] = useState(false);

  useEffect(() => {
    void loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const cid = getClubIdFromLocalStorage();
      setClubId(cid);

      if (!cid) {
        console.error("No clubId found in localStorage user object.");
        setClubName("");
        setPlayers([]);
        setMatches([]);
        setStats(null);
        return;
      }

      // ✅ PICK INFO FROM YOUR API: /api/v1/clubs/:id
      const clubPayload = await fetchClubFromApi(cid);

      // clubPayload.club.name -> "Vipers Sc"
      setClubName(clubPayload.club.name ?? "");
      setPlayers(
        Array.isArray(clubPayload.club.players) ? clubPayload.club.players : [],
      );

      // keep the rest (your existing API calls)
      const [statsRes, matchesRes] = await Promise.all([
        getClubStatistics(cid),
        getMatchesByClub(cid),
      ]);

      setStats(statsRes?.success ? statsRes.data : null);
      setMatches(matchesRes?.success ? matchesRes.data : []);
    } catch (err) {
      console.error("Failed to load dashboard:", err);
      setClubName("");
      setPlayers([]);
      setMatches([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const playersCount = players.length;

  const statCards = useMemo(
    () => [
      {
        title: "Squad Players",
        value: playersCount, // ✅ club.players.length
        icon: Users,
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        href: clubId ? `/dashboard/club-manager/players/${clubId}` : undefined,
      },
      {
        title: "Matches Played",
        value: stats?.total_matches || 0,
        icon: CalendarDays,
        color: "text-green-500",
        bgColor: "bg-green-500/10",
      },
      {
        title: "Wins",
        value: stats?.total_wins || 0,
        icon: Trophy,
        color: "text-yellow-500",
        bgColor: "bg-yellow-500/10",
      },
      {
        title: "Goals Scored",
        value: stats?.goals_scored || 0,
        icon: TrendingUp,
        color: "text-orange-500",
        bgColor: "bg-orange-500/10",
      },
    ],
    [playersCount, stats, clubId],
  );

  const topScorers = useMemo(() => {
    return players
      .filter((p) => p.stats)
      .sort((a, b) => (b.stats?.goals || 0) - (a.stats?.goals || 0))
      .slice(0, 5);
  }, [players]);

  const upcomingMatches = useMemo(() => {
    return matches
      .filter((m) => new Date(m.date) > new Date())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3);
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
        {/* ✅ Welcome header uses club.name */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent mb-2">
              {clubName
                ? `Welcome back, Manager — ${clubName}`
                : "Welcome back, Manager"}
            </h1>
            <p className="text-muted-foreground">
              Manage your team, players, and match preparations
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setShowAddPlayer(true)}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Player
          </Button>
        </div>

        {/* ✅ Squad card shows playersCount */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            const card = (
              <Card
                key={stat.title}
                className="relative overflow-hidden border-border bg-card hover:shadow-lg transition-shadow duration-300"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                      <Icon className={`${stat.color} w-6 h-6`} />
                    </div>
                  </div>

                  <div className="text-3xl font-bold mb-1">{stat.value}</div>
                  <div className="text-muted-foreground text-sm">
                    {stat.title}
                  </div>

                  {stat.title === "Squad Players" && clubName && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      Team:{" "}
                      <span className="font-medium text-foreground">
                        {clubName}
                      </span>
                    </div>
                  )}
                </div>
                <div
                  className={`absolute bottom-0 left-0 right-0 h-1 ${stat.bgColor}`}
                />
              </Card>
            );

            return stat.href ? (
              <Link key={stat.title} href={stat.href} className="block">
                {card}
              </Link>
            ) : (
              card
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Scorers */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Top Scorers</h2>
                <Button variant="ghost" size="sm" asChild>
                  <Link
                    href={
                      clubId ? `/dashboard/club-manager/players/${clubId}` : "#"
                    }
                  >
                    View All
                  </Link>
                </Button>
              </div>

              <div className="space-y-3">
                {topScorers.length > 0 ? (
                  topScorers.map((player) => (
                    <div
                      key={player.uuid}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-semibold">
                          {player.name?.[0] ?? "P"}
                        </div>
                        <div>
                          <div className="font-medium">{player.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {player.position}
                          </div>
                        </div>
                      </div>
                      <div className="font-semibold">
                        {player.stats?.goals ?? 0}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-muted-foreground">
                    No players found
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Upcoming Matches */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Upcoming Matches</h2>
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </div>

              <div className="space-y-3">
                {upcomingMatches.length > 0 ? (
                  upcomingMatches.map((m) => (
                    <div
                      key={m.uuid}
                      className="flex items-center justify-between"
                    >
                      <div>
                        <div className="font-medium">
                          {m.home_club_id} vs {m.away_club_id}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(m.date).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-muted-foreground">
                    No upcoming matches scheduled
                  </div>
                )}
              </div>

              <Button
                className="w-full mt-4 bg-primary hover:bg-primary/90"
                variant="default"
              >
                View All Matches
              </Button>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-border bg-card">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
                onClick={() => setShowAddPlayer(true)}
              >
                <Plus className="w-5 h-5" />
                <span>Add New Player</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
              >
                <Upload className="w-5 h-5" />
                <span>Upload Match Video</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
              >
                <Trophy className="w-5 h-5" />
                <span>Set Formation</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
              >
                <SettingsIcon className="w-5 h-5" />
                <span>View Statistics</span>
              </Button>
            </div>
          </div>
        </Card>

        <AddPlayerDialog
          open={showAddPlayer}
          onClose={() => setShowAddPlayer(false)}
          onSuccess={() => {
            setShowAddPlayer(false);
            void loadDashboardData();
          }}
        />
      </div>
    </DashboardLayout>
  );
}
