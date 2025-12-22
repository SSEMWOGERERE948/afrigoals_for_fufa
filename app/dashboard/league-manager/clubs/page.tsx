"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

import { Building2, Plus, Search, Users } from "lucide-react";
import { AddClubDialog } from "@/components/dialogs/add-club-dialog";
import { ClubDetailsDialog } from "@/components/dialogs/club-details-dialog";

import type { Club } from "@/types/service";
import { getCurrentUser, getLeagueClubs } from "@/core/service";

export default function LeagueManagerClubsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [leagueId, setLeagueId] = useState<number | null>(null);
  const [clubs, setClubs] = useState<Club[]>([]);

  const [showAddClub, setShowAddClub] = useState(false);

  const [selectedClubId, setSelectedClubId] = useState<number | null>(null);
  const [showClubDetails, setShowClubDetails] = useState(false);

  const [query, setQuery] = useState("");

  useEffect(() => {
    void load();
  }, []);

  const load = async () => {
    setLoading(true);
    setError(null);

    try {
      // Same pattern you use on the League dashboard :contentReference[oaicite:2]{index=2}
      const userResponse = await getCurrentUser();
      const lid = userResponse.league_id;

      if (!lid) {
        setError("No league assigned to your account");
        return;
      }

      setLeagueId(lid);

      const clubsRes = await getLeagueClubs(lid);
      // Your existing dashboard code sets clubs like this:
      // if (clubsRes) setClubs(clubsRes as Club[]) :contentReference[oaicite:3]{index=3}
      // So we keep the same approach for compatibility.
      setClubs((clubsRes as unknown as Club[]) ?? []);
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? "Failed to load clubs");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter((c) => (c.name ?? "").toLowerCase().includes(q));
  }, [clubs, query]);

  const openDetails = (clubId: number) => {
    setSelectedClubId(clubId);
    setShowClubDetails(true);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-16 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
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
        <Card className="p-6 space-y-3">
          <div className="text-lg font-semibold">Clubs</div>
          <div className="text-sm text-destructive">{error}</div>
          <div className="flex gap-2">
            <Button onClick={load}>Try Again</Button>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Clubs</h1>
            <p className="text-muted-foreground">Manage clubs in your league</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-2">
                <Building2 className="w-3.5 h-3.5" />
                Total: {clubs.length}
              </Badge>
            </div>
          </div>

          <Button
            onClick={() => setShowAddClub(true)}
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Club
          </Button>
        </div>

        {/* Search */}
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search club by name..."
            />
          </div>
        </Card>

        {/* Clubs grid */}
        {filtered.length === 0 ? (
          <Card className="p-10 text-center">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <div className="font-semibold">No clubs found</div>
            <div className="text-muted-foreground text-sm mt-1">
              Try a different search, or add a new club.
            </div>
            <Button className="mt-4" onClick={() => setShowAddClub(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Club
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((club) => (
              <Card
                key={club.id}
                className="p-5 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => openDetails(club.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-semibold">{club.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      UUID: {club.UUID || "—"}
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-blue-500/10">
                    <Building2 className="w-5 h-5 text-blue-500" />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="outline" className="gap-2">
                    <Users className="w-3.5 h-3.5" />
                    View squad
                  </Badge>
                  <Button variant="ghost" size="sm">
                    Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Dialogs */}
        {leagueId && (
          <AddClubDialog
            open={showAddClub}
            leagueId={leagueId}
            onClose={() => setShowAddClub(false)}
            onSuccess={() => {
              setShowAddClub(false);
              void load();
            }}
          />
        )}

        <ClubDetailsDialog
          open={showClubDetails}
          clubId={selectedClubId}
          onClose={() => {
            setShowClubDetails(false);
            setSelectedClubId(null);
          }}
        />
      </div>
    </DashboardLayout>
  );
}
