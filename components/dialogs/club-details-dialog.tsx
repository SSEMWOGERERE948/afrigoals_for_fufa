"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Users, Shirt, MapPin, Trophy } from "lucide-react";
import type { Player } from "@/types/service";

type ClubApiResponse = {
  club: {
    id: number;
    uuid: string;
    name: string;
    leagues: any[];
    players: Player[];
  };
};

async function fetchClubById(clubId: number): Promise<ClubApiResponse> {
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

type Props = {
  open: boolean;
  clubId: number | null;
  onClose: () => void;
};

export function ClubDetailsDialog({ open, clubId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ClubApiResponse | null>(null);

  useEffect(() => {
    if (!open || !clubId) return;

    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);
      setData(null);

      try {
        const res = await fetchClubById(clubId);
        if (!cancelled) setData(res);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Failed to load club");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [open, clubId]);

  const club = data?.club;
  const players = useMemo(
    () => (Array.isArray(club?.players) ? club!.players : []),
    [club],
  );

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Club Details</DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}

        {!loading && error && (
          <div className="space-y-3">
            <div className="text-sm text-destructive">{error}</div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        )}

        {!loading && !error && club && (
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-2xl font-bold">{club.name}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  UUID: {club.uuid}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="secondary" className="gap-2">
                    <Users className="w-3.5 h-3.5" />
                    Squad: {players.length}
                  </Badge>
                  <Badge variant="outline" className="gap-2">
                    <Trophy className="w-3.5 h-3.5" />
                    League Club
                  </Badge>
                </div>
              </div>

              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>

            {/* Players */}
            <div className="border rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-muted/40 flex items-center justify-between">
                <div className="font-semibold">Players</div>
                <div className="text-xs text-muted-foreground">
                  Showing {players.length} player
                  {players.length === 1 ? "" : "s"}
                </div>
              </div>

              {players.length === 0 ? (
                <div className="p-6 text-muted-foreground">
                  No players found for this club.
                </div>
              ) : (
                <div className="divide-y">
                  {players.map((p) => (
                    <div
                      key={p.uuid}
                      className="p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold">
                          {p.jersey_number ?? 0}
                        </div>
                        <div>
                          <div className="font-medium">{p.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {p.position} • {p.nationality}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-muted-foreground">
                        DOB:{" "}
                        {p.date_of_birth
                          ? new Date(p.date_of_birth).toISOString().slice(0, 10)
                          : "—"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
