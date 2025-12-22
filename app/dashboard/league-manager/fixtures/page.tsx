"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { getLeagueClubs } from "@/core/service";
import type { Club } from "@/types/service";

type MatchApiItem = {
  id: number;
  uuid: string;
  home_club_id: number;
  away_club_id: number;
  date: string;
  score_home: number | null;
  score_away: number | null;
  event_count: number;
};

type MatchesResponse = {
  matches: MatchApiItem[];
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

async function fetchMatches(page = 1): Promise<MatchesResponse> {
  const token = localStorage.getItem("token");

  const res = await fetch(`http://localhost:6767/api/v1/matches?page=${page}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch matches");
  }

  return res.json();
}

export default function FixturesPage() {
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState<MatchApiItem[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, [page]);

  const load = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load matches
      const res = await fetchMatches(page);
      setMatches(res.matches);
      setTotalPages(res.total_pages);

      // Load clubs once (for name resolution)
      if (clubs.length === 0) {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const leagueId = user?.league_id;
        if (leagueId) {
          const leagueClubs = await getLeagueClubs(leagueId);
          setClubs((leagueClubs as unknown as Club[]) ?? []);
        }
      }
    } catch (e: any) {
      setError(e?.message ?? "Failed to load fixtures");
    } finally {
      setLoading(false);
    }
  };

  const clubMap = useMemo(() => {
    const map = new Map<number, Club>();
    clubs.forEach((c) => map.set(c.id, c));
    return map;
  }, [clubs]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <Skeleton className="h-16 w-full" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <Card className="p-6 text-destructive">{error}</Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Fixtures</h1>
            <p className="text-muted-foreground">Scheduled matches</p>
          </div>

          <Badge variant="secondary" className="gap-2">
            <CalendarDays className="w-4 h-4" />
            Total: {matches.length}
          </Badge>
        </div>

        {/* Fixtures List */}
        {matches.length === 0 ? (
          <Card className="p-10 text-center text-muted-foreground">
            No fixtures scheduled.
          </Card>
        ) : (
          <div className="space-y-4">
            {matches.map((m) => {
              const home = clubMap.get(m.home_club_id);
              const away = clubMap.get(m.away_club_id);

              const isPlayed = m.score_home !== null && m.score_away !== null;

              return (
                <Card
                  key={m.id}
                  className="p-5 flex items-center justify-between"
                >
                  {/* Clubs */}
                  <div className="flex items-center gap-4">
                    <div className="text-right min-w-[140px]">
                      <div className="font-semibold">
                        {home?.name ?? `Club #${m.home_club_id}`}
                      </div>
                    </div>

                    <div className="text-center min-w-[80px]">
                      {isPlayed ? (
                        <div className="text-xl font-bold">
                          {m.score_home} : {m.score_away}
                        </div>
                      ) : (
                        <div className="text-muted-foreground font-semibold">
                          VS
                        </div>
                      )}
                    </div>

                    <div className="min-w-[140px]">
                      <div className="font-semibold">
                        {away?.name ?? `Club #${m.away_club_id}`}
                      </div>
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {new Date(m.date).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(m.date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>

                    <Badge
                      className="mt-2"
                      variant={isPlayed ? "default" : "outline"}
                    >
                      {isPlayed ? "Finished" : "Scheduled"}
                    </Badge>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>

          <div className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </div>

          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
