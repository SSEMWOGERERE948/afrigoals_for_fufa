"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

import AddPlayerDialog from "@/components/dialogs/add-player-dialog";
import { PlayerProfileDialog } from "@/components/dialogs/player-profile-dialog";
import { EditPlayerDialog } from "@/components/dialogs/edit-player-dialog";

import {
  Users,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { Club, Player, UserRole } from "@/types/service";
import { getClubByID, deletePlayer } from "@/core/service";

function parseRouteId(param: string | string[] | undefined): number | null {
  const v = Array.isArray(param) ? param[0] : param;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

function getUserFromLocalStorage(): {
  role?: UserRole;
  club_id?: number | null;
} | null {
  try {
    const s = localStorage.getItem("user");
    if (!s) return null;
    return JSON.parse(s);
  } catch {
    return null;
  }
}

function formatDOB(dob: string): string {
  if (!dob) return "N/A";
  const idx = dob.indexOf("T");
  return idx > 0 ? dob.slice(0, idx) : dob;
}

function getPositionColor(position: string) {
  const colors: Record<string, string> = {
    Goalkeeper:
      "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    Defender: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    "Left Back":
      "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    "Right Back":
      "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    "Center Back":
      "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    Midfielder:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    "Defensive Midfielder":
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    "Attacking Midfielder":
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    Forward: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    Winger: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    Striker: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };
  return (
    colors[position] ||
    "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
  );
}

export default function PlayersPage() {
  const params = useParams();
  const { toast } = useToast();

  const clubId = useMemo(() => parseRouteId(params?.id), [params]);

  const [club, setClub] = useState<Club | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  const [canManage, setCanManage] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [positionFilter, setPositionFilter] = useState<string>("all");

  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const [busyId, setBusyId] = useState<number | null>(null);

  const positions = [
    "Goalkeeper",
    "Defender",
    "Left Back",
    "Right Back",
    "Center Back",
    "Midfielder",
    "Defensive Midfielder",
    "Attacking Midfielder",
    "Winger",
    "Forward",
    "Striker",
  ];

  useEffect(() => {
    if (!clubId) {
      toast({
        title: "Invalid route",
        description: "Club id is missing/invalid",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    const u = getUserFromLocalStorage();
    const role = u?.role;
    const uClubId = Number(u?.club_id ?? 0);
    setCanManage(
      role === "afrigoals_admin" ||
        role === "league" ||
        (role === "club_manager" && uClubId === clubId),
    );

    void loadClubAndPlayers(clubId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clubId]);

  useEffect(() => {
    let out = [...players];
    const q = searchQuery.trim().toLowerCase();

    if (q) {
      out = out.filter((p) => {
        return (
          p.name.toLowerCase().includes(q) ||
          (p.position || "").toLowerCase().includes(q) ||
          (p.nationality || "").toLowerCase().includes(q) ||
          String(p.jersey_number || "").includes(q)
        );
      });
    }

    if (positionFilter !== "all") {
      out = out.filter((p) => p.position === positionFilter);
    }

    setFilteredPlayers(out);
  }, [players, searchQuery, positionFilter]);

  const loadClubAndPlayers = async (id: number) => {
    setLoading(true);
    try {
      const res: any = await getClubByID(id);

      // Debug in console so you see shape instantly
      console.log("getClubByID response:", res);

      // Your endpoint shows: { club: {...} }
      // Depending on your service wrapper, it may be:
      // - res.data.club
      // - res.club
      // - res.data (already club)
      const clubObj: Club | undefined =
        res?.data?.club ?? res?.club ?? res?.data;

      if (!clubObj) {
        setClub(null);
        setPlayers([]);
        toast({
          title: "No club returned",
          description: "API returned an unexpected shape. Check console log.",
          variant: "destructive",
        });
        return;
      }

      setClub(clubObj);
      setPlayers(
        Array.isArray((clubObj as any).players) ? (clubObj as any).players : [],
      );
    } catch (e: any) {
      console.error(e);
      toast({
        title: "Load failed",
        description: e?.message || "Failed to load club and players",
        variant: "destructive",
      });
      setClub(null);
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (p: Player) => {
    const ok = window.confirm(`Delete player "${p.name}"?`);
    if (!ok) return;

    setBusyId(p.id);
    try {
      await deletePlayer(p.id);
      toast({ title: "Deleted", description: "Player removed successfully" });
      setShowProfile(false);
      setShowEdit(false);
      setSelectedPlayer(null);
      if (clubId) await loadClubAndPlayers(clubId);
    } catch (e) {
      console.error(e);
      toast({
        title: "Error",
        description: "Failed to delete player",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Hard fallback: if club is null, still show a visible error card (so it's never "blank")
  if (!club) {
    return (
      <DashboardLayout>
        <Card className="p-6">
          <div className="text-lg font-semibold mb-2">Players</div>
          <div className="text-muted-foreground">
            Club data did not load. Open DevTools → Console and inspect{" "}
            <code>getClubByID response</code>.
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{club.name} Players</h1>
            <p className="text-muted-foreground">
              Showing {filteredPlayers.length} of {players.length}
            </p>
          </div>

          {canManage && (
            <Button onClick={() => setShowAddPlayer(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Player
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-10"
                placeholder="Search by name, jersey, nationality..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Select value={positionFilter} onValueChange={setPositionFilter}>
              <SelectTrigger className="w-full md:w-[240px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Positions</SelectItem>
                {positions.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Grid */}
        {filteredPlayers.length === 0 ? (
          <Card className="p-10 text-center">
            <Users className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <div className="font-semibold">No players found</div>
            <div className="text-muted-foreground">
              Change filters or add a player.
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlayers.map((p) => (
              <Card
                key={p.uuid || String(p.id)}
                className="p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => {
                  setSelectedPlayer(p);
                  setShowProfile(true);
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    {/* Jersey number */}
                    <div className="w-14 h-14 rounded-full bg-primary/90 text-primary-foreground flex items-center justify-center text-xl font-bold">
                      {p.jersey_number || "—"}
                    </div>

                    <div>
                      <div className="text-lg font-semibold">{p.name}</div>
                      <Badge className={getPositionColor(p.position)}>
                        {p.position || "Unknown"}
                      </Badge>
                    </div>
                  </div>

                  {canManage && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          disabled={busyId === p.id}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSelectedPlayer(p);
                            setShowEdit(true);
                          }}
                        >
                          <Edit className="w-4 h-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onSelect={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            void onDelete(p);
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                <div className="mt-4 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Nationality</span>
                    <span className="font-medium">
                      {p.nationality || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">DOB</span>
                    <span className="font-medium">
                      {formatDOB(p.date_of_birth)}
                    </span>
                  </div>

                  {/* Mini stats */}
                  <div className="pt-2 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-muted p-2 text-center">
                      <div className="text-muted-foreground">Goals</div>
                      <div className="font-semibold">{p.stats?.goals ?? 0}</div>
                    </div>
                    <div className="rounded-lg bg-muted p-2 text-center">
                      <div className="text-muted-foreground">Assists</div>
                      <div className="font-semibold">
                        {p.stats?.assists ?? 0}
                      </div>
                    </div>
                    <div className="rounded-lg bg-muted p-2 text-center">
                      <div className="text-muted-foreground">Matches</div>
                      <div className="font-semibold">
                        {p.stats?.matches ?? 0}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Dialogs */}
        {canManage && (
          <AddPlayerDialog
            open={showAddPlayer}
            onClose={() => setShowAddPlayer(false)}
            onSuccess={() => {
              setShowAddPlayer(false);
              if (clubId) void loadClubAndPlayers(clubId);
            }}
          />
        )}

        <PlayerProfileDialog
          open={showProfile}
          onClose={() => setShowProfile(false)}
          player={selectedPlayer}
          onEdit={(p) => {
            setSelectedPlayer(p);
            setShowProfile(false);
            setShowEdit(true);
          }}
          onDelete={(p) => void onDelete(p)}
          deleting={busyId !== null && busyId === selectedPlayer?.id}
        />

        {canManage && (
          <EditPlayerDialog
            open={showEdit}
            onClose={() => setShowEdit(false)}
            player={selectedPlayer}
            onSuccess={() => {
              setShowEdit(false);
              setSelectedPlayer(null);
              if (clubId) void loadClubAndPlayers(clubId);
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
