"use client";

import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  CalendarDays,
  Trophy,
  TrendingUp,
  Plus,
  Upload,
  Settings as SettingsIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getClubPlayers,
  getMatchesByClub,
  getClubStatistics,
} from "@/core/service";
import { Player, Match, ClubStatistics } from "@/types/service";
import AddPlayerDialog from "@/components/dialogs/add-player-dialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClubManagerDashboard() {
  const [stats, setStats] = useState<ClubStatistics | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddPlayer, setShowAddPlayer] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) return;

      const user = JSON.parse(userStr);
      const clubId = user.ClubID;

      if (!clubId) {
        console.error("No club ID found for user");
        return;
      }

      // Load stats, players, and matches in parallel
      const [statsRes, playersRes, matchesRes] = await Promise.all([
        getClubStatistics(clubId),
        getClubPlayers(clubId),
        getMatchesByClub(clubId),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (playersRes.success) setPlayers(playersRes.data);
      if (matchesRes.success) setMatches(matchesRes.data);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Squad Players",
      value: stats?.TotalPlayers || 0,
      icon: Users,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Matches Played",
      value: stats?.TotalMatches || 0,
      icon: CalendarDays,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Wins",
      value: stats?.TotalWins || 0,
      icon: Trophy,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
    {
      title: "Goals Scored",
      value: stats?.GoalsScored || 0,
      icon: TrendingUp,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ];

  const topScorers = players
    .filter((p) => p.Stats)
    .sort((a, b) => (b.Stats?.Goals || 0) - (a.Stats?.Goals || 0))
    .slice(0, 5);

  const upcomingMatches = matches
    .filter((m) => new Date(m.Date) > new Date())
    .sort((a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime())
    .slice(0, 3);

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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent mb-2">
              Club Manager Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage your team, players, and match preparations
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowAddPlayer(true)}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Player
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
                </div>
                <div
                  className={`absolute bottom-0 left-0 right-0 h-1 ${stat.bgColor}`}
                />
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Scorers */}
          <Card className="border-border bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Top Scorers</h2>
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </div>
              <div className="space-y-3">
                {topScorers.length > 0 ? (
                  topScorers.map((player, i) => (
                    <div
                      key={player.ID}
                      className="flex items-center justify-between p-4 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary">
                          <span className="text-primary font-bold text-sm">
                            {player.JerseyNumber}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium">{player.Name}</div>
                          <div className="text-muted-foreground text-sm">
                            {player.Position}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">
                          {player.Stats?.Goals || 0}
                        </div>
                        <div className="text-muted-foreground text-xs">
                          Goals
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No players yet. Add your first player!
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
                  upcomingMatches.map((match) => (
                    <div
                      key={match.ID}
                      className="p-4 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-muted-foreground text-sm">
                          {new Date(match.Date).toLocaleDateString()}
                        </span>
                        <span className="text-primary text-sm font-medium">
                          {Math.ceil(
                            (new Date(match.Date).getTime() -
                              new Date().getTime()) /
                              (1000 * 60 * 60 * 24),
                          )}{" "}
                          days
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Home</span>
                        <span className="text-muted-foreground font-medium">
                          VS
                        </span>
                        <span className="font-medium">Away</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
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
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
                onClick={() => setShowAddPlayer(true)}
              >
                <Plus className="w-5 h-5" />
                <span>Add New Player</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
              >
                <Upload className="w-5 h-5" />
                <span>Upload Match Video</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
              >
                <Trophy className="w-5 h-5" />
                <span>Set Formation</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 hover:bg-primary/10 hover:border-primary"
              >
                <SettingsIcon className="w-5 h-5" />
                <span>View Statistics</span>
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Dialogs */}
      <AddPlayerDialog
        open={showAddPlayer}
        onClose={() => setShowAddPlayer(false)}
        onSuccess={() => {
          setShowAddPlayer(false);
          loadDashboardData();
        }}
      />
    </DashboardLayout>
  );
}
