"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  Search,
  Users,
  Trophy,
  Clock,
  MapPin,
  Edit,
  Save,
  X,
  Eye,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

import {
  getClubByID,
  getCurrentUser,
  getMatchesByClub,
  listClubs,
  createFormation,
  updateFormation,
} from "@/core/service";
import {
  Club,
  Formation,
  LineupPlayerInput,
  Match,
  Player,
  SetFormationRequest,
} from "@/types/service";

interface LocalLineupPlayer {
  player_id: number;
  position: string;
  grid_x: number;
  grid_y: number;
  player?: Player;
}

interface User {
  id: number;
  uuid: string;
  email: string;
  role: string;
  club_id?: number | null;
  league_id: number;
  created_at: string;
  updated_at: string;
}

// ========== Utilities ==========
function normalizeToSnakeCase(obj: any): any {
  if (obj === null || obj === undefined) return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => normalizeToSnakeCase(item));
  }

  if (typeof obj === "object") {
    const normalized: any = {};

    for (const key in obj) {
      // Convert PascalCase to snake_case properly
      const snakeKey = key
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2") // Handle consecutive capitals
        .replace(/([a-z\d])([A-Z])/g, "$1_$2") // Handle normal camelCase
        .toLowerCase();

      normalized[snakeKey] = normalizeToSnakeCase(obj[key]);
    }

    return normalized;
  }

  return obj;
}

function getClubName(
  club: Club | undefined,
  clubId: number,
  allClubs: Club[],
): string {
  if (club) return club.name;
  const foundClub = allClubs.find((c) => c.id === clubId);
  return foundClub?.name || "TBD";
}

function formatMatchDate(date: string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatMatchTime(date: string): string {
  const d = new Date(date);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getMatchStatus(match: Match): { label: string; color: string } {
  const now = new Date();
  const matchDate = new Date(match.date);

  if (match.score_home !== null && match.score_away !== null) {
    return { label: "Completed", color: "bg-gray-500" };
  }

  if (matchDate < now) {
    return { label: "In Progress", color: "bg-green-500" };
  }

  const daysDiff = Math.ceil(
    (matchDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysDiff <= 3) {
    return { label: "Upcoming", color: "bg-orange-500" };
  }

  return { label: "Scheduled", color: "bg-blue-500" };
}

const FORMATIONS = [
  "4-4-2",
  "4-3-3",
  "3-5-2",
  "4-2-3-1",
  "3-4-3",
  "5-3-2",
  "4-5-1",
  "4-1-4-1",
];

const FORMATION_POSITIONS: Record<string, { x: number; y: number }[]> = {
  "4-4-2": [
    { x: 50, y: 5 }, // GK
    { x: 15, y: 25 }, // LB
    { x: 35, y: 25 }, // CB
    { x: 65, y: 25 }, // CB
    { x: 85, y: 25 }, // RB
    { x: 15, y: 50 }, // LM
    { x: 35, y: 50 }, // CM
    { x: 65, y: 50 }, // CM
    { x: 85, y: 50 }, // RM
    { x: 35, y: 75 }, // ST
    { x: 65, y: 75 }, // ST
  ],
  "4-3-3": [
    { x: 50, y: 5 },
    { x: 15, y: 25 },
    { x: 35, y: 25 },
    { x: 65, y: 25 },
    { x: 85, y: 25 },
    { x: 25, y: 50 },
    { x: 50, y: 50 },
    { x: 75, y: 50 },
    { x: 20, y: 75 },
    { x: 50, y: 75 },
    { x: 80, y: 75 },
  ],
  "3-5-2": [
    { x: 50, y: 5 },
    { x: 25, y: 25 },
    { x: 50, y: 25 },
    { x: 75, y: 25 },
    { x: 15, y: 50 },
    { x: 35, y: 50 },
    { x: 50, y: 50 },
    { x: 65, y: 50 },
    { x: 85, y: 50 },
    { x: 35, y: 75 },
    { x: 65, y: 75 },
  ],
  "4-2-3-1": [
    { x: 50, y: 5 },
    { x: 15, y: 25 },
    { x: 35, y: 25 },
    { x: 65, y: 25 },
    { x: 85, y: 25 },
    { x: 35, y: 45 },
    { x: 65, y: 45 },
    { x: 20, y: 60 },
    { x: 50, y: 60 },
    { x: 80, y: 60 },
    { x: 50, y: 80 },
  ],
  "3-4-3": [
    { x: 50, y: 5 },
    { x: 25, y: 25 },
    { x: 50, y: 25 },
    { x: 75, y: 25 },
    { x: 20, y: 50 },
    { x: 40, y: 50 },
    { x: 60, y: 50 },
    { x: 80, y: 50 },
    { x: 20, y: 75 },
    { x: 50, y: 75 },
    { x: 80, y: 75 },
  ],
  "5-3-2": [
    { x: 50, y: 5 },
    { x: 10, y: 25 },
    { x: 30, y: 25 },
    { x: 50, y: 25 },
    { x: 70, y: 25 },
    { x: 90, y: 25 },
    { x: 25, y: 50 },
    { x: 50, y: 50 },
    { x: 75, y: 50 },
    { x: 35, y: 75 },
    { x: 65, y: 75 },
  ],
  "4-5-1": [
    { x: 50, y: 5 },
    { x: 15, y: 25 },
    { x: 35, y: 25 },
    { x: 65, y: 25 },
    { x: 85, y: 25 },
    { x: 15, y: 50 },
    { x: 35, y: 50 },
    { x: 50, y: 50 },
    { x: 65, y: 50 },
    { x: 85, y: 50 },
    { x: 50, y: 75 },
  ],
  "4-1-4-1": [
    { x: 50, y: 5 },
    { x: 15, y: 25 },
    { x: 35, y: 25 },
    { x: 65, y: 25 },
    { x: 85, y: 25 },
    { x: 50, y: 40 },
    { x: 15, y: 55 },
    { x: 35, y: 55 },
    { x: 65, y: 55 },
    { x: 85, y: 55 },
    { x: 50, y: 75 },
  ],
};

// Formation position labels
const FORMATION_LABELS: Record<string, string[]> = {
  "4-4-2": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "MID",
    "FWD",
    "FWD",
  ],
  "4-3-3": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "FWD",
    "FWD",
    "FWD",
  ],
  "3-5-2": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "MID",
    "MID",
    "FWD",
    "FWD",
  ],
  "4-2-3-1": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "MID",
    "MID",
    "FWD",
  ],
  "3-4-3": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "MID",
    "FWD",
    "FWD",
    "FWD",
  ],
  "5-3-2": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "FWD",
    "FWD",
  ],
  "4-5-1": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "MID",
    "MID",
    "FWD",
  ],
  "4-1-4-1": [
    "GK",
    "DEF",
    "DEF",
    "DEF",
    "DEF",
    "MID",
    "MID",
    "MID",
    "MID",
    "MID",
    "FWD",
  ],
};

// Helper to get best players for each position type
function getBestPlayersForPosition(
  players: Player[],
  positionType: string,
): Player[] {
  const positionMap: Record<string, string[]> = {
    GK: ["Goalkeeper", "GK"],
    DEF: ["Defender", "Defence", "DEF"],
    MID: ["Midfielder", "Midfield", "MID"],
    FWD: ["Forward", "Striker", "FWD", "Attacker"],
  };

  const validPositions = positionMap[positionType] || [];

  return players.filter((p) =>
    validPositions.some((vp) =>
      p.position.toLowerCase().includes(vp.toLowerCase()),
    ),
  );
}

// Auto-assign best players to formation
function autoAssignLineup(
  formation: string,
  players: Player[],
): LocalLineupPlayer[] {
  const positions = FORMATION_POSITIONS[formation] || [];
  const labels = FORMATION_LABELS[formation] || [];
  const lineup: LocalLineupPlayer[] = [];
  const usedPlayerIds = new Set<number>();

  positions.forEach((pos, idx) => {
    const positionType = labels[idx];
    const availablePlayers = getBestPlayersForPosition(
      players,
      positionType,
    ).filter((p) => !usedPlayerIds.has(p.id));

    if (availablePlayers.length > 0) {
      const player = availablePlayers[0]; // Pick first available
      lineup.push({
        player_id: player.id,
        position: player.position,
        grid_x: pos.x,
        grid_y: pos.y,
        player: player,
      });
      usedPlayerIds.add(player.id);
    }
  });

  return lineup;
}

// ========== Component ==========
export default function MatchesPage() {
  const params = useParams();

  const [club, setClub] = useState<Club | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [clubId, setClubId] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [showFormationDialog, setShowFormationDialog] = useState(false);
  const [viewFormationDialog, setViewFormationDialog] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [viewingFormation, setViewingFormation] = useState<Formation | null>(
    null,
  );
  const [editingFormation, setEditingFormation] = useState<Formation | null>(
    null,
  );
  const [selectedFormationType, setSelectedFormationType] = useState("4-4-2");
  const [lineup, setLineup] = useState<LocalLineupPlayer[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let out = [...matches];
    const q = searchQuery.trim().toLowerCase();

    if (q) {
      out = out.filter((m) => {
        const homeName = getClubName(m.home_club, m.home_club_id, clubs);
        const awayName = getClubName(m.away_club, m.away_club_id, clubs);

        return (
          homeName.toLowerCase().includes(q) ||
          awayName.toLowerCase().includes(q) ||
          formatMatchDate(m.date).toLowerCase().includes(q)
        );
      });
    }

    if (statusFilter !== "all") {
      out = out.filter((m) => getMatchStatus(m).label === statusFilter);
    }

    setFilteredMatches(out);
  }, [matches, searchQuery, statusFilter, clubs]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load current user
      const currentUser: any = await getCurrentUser();
      const normalizedUser = normalizeToSnakeCase(currentUser);
      setUser(normalizedUser);

      if (!normalizedUser.club_id) {
        throw new Error("User is not associated with a club");
      }

      setClubId(normalizedUser.club_id);

      // Load club and players
      const clubRes: any = await getClubByID(normalizedUser.club_id);
      const rawClubData = clubRes?.data ?? clubRes;
      const clubObj: Club = normalizeToSnakeCase(rawClubData.club);

      if (!clubObj) {
        throw new Error("Failed to load club data");
      }

      setClub(clubObj);
      setPlayers(Array.isArray(clubObj.players) ? clubObj.players : []);

      console.log("Loaded club:", clubObj);
      console.log("Loaded players:", clubObj.players);

      // Load all clubs for name resolution
      try {
        const allClubsData: any = await listClubs();
        const normalizedClubs = normalizeToSnakeCase(allClubsData);
        setClubs(Array.isArray(normalizedClubs) ? normalizedClubs : []);
      } catch (clubsError) {
        console.warn("Failed to load clubs list:", clubsError);
        setClubs([]);
      }

      // Load matches for this club
      try {
        const matchesRes: any = await getMatchesByClub(normalizedUser.club_id);
        console.log("Matches response:", matchesRes);

        // Handle different response structures
        let matchesData: any[] = [];
        if (matchesRes?.matches) {
          matchesData = matchesRes.matches;
        } else if (matchesRes?.data?.matches) {
          matchesData = matchesRes.data.matches;
        } else if (matchesRes?.data && Array.isArray(matchesRes.data)) {
          matchesData = matchesRes.data;
        } else if (Array.isArray(matchesRes)) {
          matchesData = matchesRes;
        }

        const normalizedMatches = normalizeToSnakeCase(matchesData);
        console.log("Processed matches:", normalizedMatches);
        setMatches(normalizedMatches);
      } catch (matchError) {
        console.warn("Failed to load matches, using empty array:", matchError);
        setMatches([]);
      }
    } catch (e: any) {
      console.error(e);
      toast.error("Load failed", {
        description: e?.message || "Failed to load data",
      });
    } finally {
      setLoading(false);
    }
  };

  const viewFormation = (match: Match) => {
    const formation = match.formations?.find((f) => f.club_id === clubId);

    if (!formation) {
      toast.error("No formation found for this match");
      return;
    }

    setSelectedMatch(match);
    setViewingFormation(formation);
    setViewFormationDialog(true);
  };

  const openFormationBuilder = (match: Match) => {
    setSelectedMatch(match);

    // Check if formation already exists
    const existingFormation = match.formations?.find(
      (f) => f.club_id === clubId,
    );

    if (existingFormation) {
      setEditingFormation(existingFormation);
      setSelectedFormationType(existingFormation.formation);

      // Convert existing lineup to local format
      const existingLineup: LocalLineupPlayer[] = (
        existingFormation.lineup || []
      ).map((lp) => ({
        player_id: lp.player_id,
        position: lp.position,
        grid_x: lp.x,
        grid_y: lp.y,
        player: players.find((p) => p.id === lp.player_id),
      }));

      setLineup(existingLineup);
    } else {
      setEditingFormation(null);
      setSelectedFormationType("4-4-2");
      // Auto-assign best players for default formation
      const autoLineup = autoAssignLineup("4-4-2", players);
      setLineup(autoLineup);
    }

    setShowFormationDialog(true);
  };

  const handlePlayerSelect = (
    positionIndex: number,
    playerId: number | null,
  ) => {
    const newLineup = [...lineup];
    const positions = FORMATION_POSITIONS[selectedFormationType] || [];

    if (playerId === null) {
      // Remove player from position
      const filtered = newLineup.filter((lp) => {
        const pos = positions[positionIndex];
        return !(lp.grid_x === pos.x && lp.grid_y === pos.y);
      });
      setLineup(filtered);
      return;
    }

    // Check if player already in lineup
    const existingIndex = newLineup.findIndex(
      (lp) => lp.player_id === playerId,
    );
    if (existingIndex >= 0) {
      toast.error("Player already selected", {
        description: "This player is already in the lineup",
      });
      return;
    }

    const pos = positions[positionIndex];
    const player = players.find((p) => p.id === playerId);

    if (!player) {
      toast.error("Player not found", {
        description: "Unable to find player information",
      });
      return;
    }

    // Remove any player at this position
    const filtered = newLineup.filter(
      (lp) => !(lp.grid_x === pos.x && lp.grid_y === pos.y),
    );

    // Add new player
    filtered.push({
      player_id: playerId,
      position: player.position,
      grid_x: pos.x,
      grid_y: pos.y,
      player: player,
    });

    setLineup(filtered);
  };

  const handleSaveFormation = async () => {
    if (!selectedMatch || !clubId) return;

    if (lineup.length !== 11) {
      toast.error("Incomplete lineup", {
        description: "Please select all 11 players",
      });
      return;
    }

    setSaving(true);
    try {
      // Prepare lineup data
      const lineupData: LineupPlayerInput[] = lineup.map((lp) => ({
        player_id: lp.player_id,
        name: lp.player?.name || "",
        jersey_number: lp.player?.jersey_number || 0,
        position: lp.position,
        x: lp.grid_x,
        y: lp.grid_y,
      }));

      if (editingFormation) {
        // Update existing formation
        await updateFormation(editingFormation.id, {
          formation: selectedFormationType,
          lineup: lineupData,
        });
        toast.success("Formation updated successfully");
      } else {
        // Create new formation
        const payload: SetFormationRequest = {
          match_id: selectedMatch.id,
          club_id: clubId,
          formation: selectedFormationType,
          lineup: lineupData,
        };
        await createFormation(payload);
        toast.success("Formation created successfully");
      }

      setShowFormationDialog(false);
      await loadData();
    } catch (e: any) {
      console.error(e);
      toast.error("Save failed", {
        description: e?.message || "Failed to save formation",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!club) {
    return (
      <DashboardLayout>
        <Card className="p-6">
          <div className="text-lg font-semibold mb-2">Matches</div>
          <div className="text-muted-foreground">Failed to load club data</div>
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
            <h1 className="text-2xl font-bold">{club.name} Matches</h1>
            <p className="text-muted-foreground">
              Manage formations and lineups for scheduled matches
            </p>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-10"
                placeholder="Search matches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Matches</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="Upcoming">Upcoming</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">All Matches</TabsTrigger>
            <TabsTrigger value="home">Home Games</TabsTrigger>
            <TabsTrigger value="away">Away Games</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4 mt-6">
            {filteredMatches.length === 0 ? (
              <Card className="p-10 text-center">
                <Trophy className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <div className="font-semibold">No matches found</div>
                <div className="text-muted-foreground">
                  Matches will appear here once scheduled by the league
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredMatches.map((match) => {
                  const status = getMatchStatus(match);
                  const isHome = match.home_club_id === clubId;
                  const hasFormation = match.formations?.some(
                    (f) => f.club_id === clubId,
                  );

                  return (
                    <Card key={match.uuid} className="p-6">
                      {/* Status Badge */}
                      <div className="flex items-center justify-between mb-4">
                        <Badge className={`${status.color} text-white`}>
                          {status.label}
                        </Badge>
                        {hasFormation && (
                          <Badge variant="outline" className="text-green-600">
                            Formation Set
                          </Badge>
                        )}
                      </div>

                      {/* Match Info */}
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex-1 text-center">
                          <div className="text-lg font-bold">
                            {getClubName(
                              match.home_club,
                              match.home_club_id,
                              clubs,
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {isHome && "(Home)"}
                          </div>
                        </div>

                        <div className="px-6">
                          <div className="text-3xl font-bold">
                            {match.score_home !== null &&
                            match.score_away !== null ? (
                              <>
                                {match.score_home} - {match.score_away}
                              </>
                            ) : (
                              "vs"
                            )}
                          </div>
                        </div>

                        <div className="flex-1 text-center">
                          <div className="text-lg font-bold">
                            {getClubName(
                              match.away_club,
                              match.away_club_id,
                              clubs,
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {!isHome && "(Away)"}
                          </div>
                        </div>
                      </div>

                      {/* Date/Time/Venue */}
                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="w-4 h-4 mr-2" />
                          {formatMatchDate(match.date)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="w-4 h-4 mr-2" />
                          {formatMatchTime(match.date)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <MapPin className="w-4 h-4 mr-2" />
                          {isHome
                            ? getClubName(
                                match.home_club,
                                match.home_club_id,
                                clubs,
                              ) + " Stadium"
                            : getClubName(
                                match.away_club,
                                match.away_club_id,
                                clubs,
                              ) + " Stadium"}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {hasFormation ? (
                        <div className="flex gap-2">
                          <Button
                            className="flex-1"
                            variant="outline"
                            onClick={() => viewFormation(match)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Formation
                          </Button>
                          {match.score_home === null &&
                            match.score_away === null && (
                              <Button
                                className="flex-1"
                                onClick={() => openFormationBuilder(match)}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                              </Button>
                            )}
                        </div>
                      ) : (
                        match.score_home === null &&
                        match.score_away === null && (
                          <Button
                            className="w-full"
                            onClick={() => openFormationBuilder(match)}
                          >
                            <Users className="w-4 h-4 mr-2" />
                            Set Formation
                          </Button>
                        )
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="home" className="space-y-4 mt-6">
            {filteredMatches.filter((m) => m.home_club_id === clubId).length ===
            0 ? (
              <Card className="p-10 text-center">
                <Trophy className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <div className="font-semibold">No home matches found</div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredMatches
                  .filter((m) => m.home_club_id === clubId)
                  .map((match) => {
                    const status = getMatchStatus(match);
                    const hasFormation = match.formations?.some(
                      (f) => f.club_id === clubId,
                    );

                    return (
                      <Card key={match.uuid} className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <Badge className={`${status.color} text-white`}>
                            {status.label}
                          </Badge>
                          {hasFormation && (
                            <Badge variant="outline" className="text-green-600">
                              Formation Set
                            </Badge>
                          )}
                        </div>
                        <div className="text-center font-semibold mb-4 text-blue-600">
                          Home Match
                        </div>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex-1 text-center">
                            <div className="text-lg font-bold">
                              {getClubName(
                                match.home_club,
                                match.home_club_id,
                                clubs,
                              )}
                            </div>
                          </div>
                          <div className="px-6">
                            <div className="text-3xl font-bold">
                              {match.score_home !== null &&
                              match.score_away !== null
                                ? `${match.score_home} - ${match.score_away}`
                                : "vs"}
                            </div>
                          </div>
                          <div className="flex-1 text-center">
                            <div className="text-lg font-bold">
                              {getClubName(
                                match.away_club,
                                match.away_club_id,
                                clubs,
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex items-center text-muted-foreground">
                            <Calendar className="w-4 h-4 mr-2" />
                            {formatMatchDate(match.date)}
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <Clock className="w-4 h-4 mr-2" />
                            {formatMatchTime(match.date)}
                          </div>
                        </div>
                        {hasFormation ? (
                          <div className="flex gap-2">
                            <Button
                              className="flex-1"
                              variant="outline"
                              onClick={() => viewFormation(match)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                            {match.score_home === null &&
                              match.score_away === null && (
                                <Button
                                  className="flex-1"
                                  onClick={() => openFormationBuilder(match)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit
                                </Button>
                              )}
                          </div>
                        ) : (
                          match.score_home === null &&
                          match.score_away === null && (
                            <Button
                              className="w-full"
                              onClick={() => openFormationBuilder(match)}
                            >
                              <Users className="w-4 h-4 mr-2" />
                              Set Formation
                            </Button>
                          )
                        )}
                      </Card>
                    );
                  })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="away" className="space-y-4 mt-6">
            {filteredMatches.filter((m) => m.away_club_id === clubId).length ===
            0 ? (
              <Card className="p-10 text-center">
                <Trophy className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <div className="font-semibold">No away matches found</div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredMatches
                  .filter((m) => m.away_club_id === clubId)
                  .map((match) => {
                    const status = getMatchStatus(match);
                    console.log("Match formations:", match);
                    const hasFormation = match.formations?.some(
                      (f) => f.club_id === clubId,
                    );

                    return (
                      <Card key={match.uuid} className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <Badge className={`${status.color} text-white`}>
                            {status.label}
                          </Badge>
                          {hasFormation && (
                            <Badge variant="outline" className="text-green-600">
                              Formation Set
                            </Badge>
                          )}
                        </div>
                        <div className="text-center font-semibold mb-4 text-purple-600">
                          Away Match
                        </div>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex-1 text-center">
                            <div className="text-lg font-bold">
                              {getClubName(
                                match.home_club,
                                match.home_club_id,
                                clubs,
                              )}
                            </div>
                          </div>
                          <div className="px-6">
                            <div className="text-3xl font-bold">
                              {match.score_home !== null &&
                              match.score_away !== null
                                ? `${match.score_home} - ${match.score_away}`
                                : "vs"}
                            </div>
                          </div>
                          <div className="flex-1 text-center">
                            <div className="text-lg font-bold">
                              {getClubName(
                                match.away_club,
                                match.away_club_id,
                                clubs,
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex items-center text-muted-foreground">
                            <Calendar className="w-4 h-4 mr-2" />
                            {formatMatchDate(match.date)}
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <Clock className="w-4 h-4 mr-2" />
                            {formatMatchTime(match.date)}
                          </div>
                        </div>
                        {hasFormation ? (
                          <div className="flex gap-2">
                            <Button
                              className="flex-1"
                              variant="outline"
                              onClick={() => viewFormation(match)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                            {match.score_home === null &&
                              match.score_away === null && (
                                <Button
                                  className="flex-1"
                                  onClick={() => openFormationBuilder(match)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit
                                </Button>
                              )}
                          </div>
                        ) : (
                          match.score_home === null &&
                          match.score_away === null && (
                            <Button
                              className="w-full"
                              onClick={() => openFormationBuilder(match)}
                            >
                              <Users className="w-4 h-4 mr-2" />
                              Set Formation
                            </Button>
                          )
                        )}
                      </Card>
                    );
                  })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* View Formation Dialog */}
        <Dialog
          open={viewFormationDialog}
          onOpenChange={setViewFormationDialog}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Formation Details</DialogTitle>
              <DialogDescription>
                {viewingFormation &&
                  selectedMatch &&
                  `${getClubName(selectedMatch.home_club, selectedMatch.home_club_id, clubs)} vs ${getClubName(selectedMatch.away_club, selectedMatch.away_club_id, clubs)}`}
              </DialogDescription>
            </DialogHeader>

            {viewingFormation && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">
                      Formation Type
                    </div>
                    <div className="text-2xl font-bold">
                      {viewingFormation.formation}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-600">
                    {viewingFormation.lineup?.length || 0} Players
                  </Badge>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Visual Field */}
                  <Card className="p-4">
                    <div className="text-sm font-medium mb-4">
                      Formation Preview
                    </div>
                    <div
                      className="relative bg-gradient-to-b from-green-600 to-green-700 rounded-lg overflow-hidden"
                      style={{ paddingBottom: "120%" }}
                    >
                      {/* Field lines */}
                      <div className="absolute inset-0">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-12 border-2 border-white/30" />
                        <div className="absolute top-1/2 left-0 right-0 border-t-2 border-white/30" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-white/30" />
                      </div>

                      {/* Player positions */}
                      {viewingFormation.lineup?.map((lp) => (
                        <div
                          key={lp.id}
                          className="absolute w-12 h-12 -translate-x-1/2 -translate-y-1/2"
                          style={{
                            left: `${lp.x}%`,
                            top: `${lp.y}%`,
                          }}
                        >
                          <div className="w-full h-full rounded-full flex items-center justify-center text-xs font-bold bg-blue-500 text-white">
                            {lp.jersey_number}
                          </div>
                          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-white bg-black/50 px-1 rounded whitespace-nowrap">
                            {lp.name?.split(" ").pop()?.slice(0, 8)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Player List */}
                  <Card className="p-4">
                    <div className="text-sm font-medium mb-4">
                      Starting Lineup
                    </div>
                    <div className="space-y-2 max-h-[600px] overflow-y-auto">
                      {viewingFormation.lineup?.map((lp, idx) => (
                        <div
                          key={lp.id}
                          className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                        >
                          <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                            {lp.jersey_number}
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold">{lp.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {lp.position}
                            </div>
                          </div>
                          <Badge variant="outline">{idx + 1}</Badge>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setViewFormationDialog(false)}
              >
                Close
              </Button>
              {viewingFormation && selectedMatch?.score_home === null && (
                <Button
                  onClick={() => {
                    setViewFormationDialog(false);
                    openFormationBuilder(selectedMatch);
                  }}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Formation
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Formation Builder Dialog */}
        <Dialog
          open={showFormationDialog}
          onOpenChange={setShowFormationDialog}
        >
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingFormation ? "Edit Formation" : "Set Formation"}
              </DialogTitle>
              <DialogDescription>
                {selectedMatch &&
                  `${getClubName(selectedMatch.home_club, selectedMatch.home_club_id, clubs)} vs ${getClubName(selectedMatch.away_club, selectedMatch.away_club_id, clubs)} - ${formatMatchDate(selectedMatch.date)}`}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Formation Selector */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Select Formation
                </label>
                <Select
                  value={selectedFormationType}
                  onValueChange={(val) => {
                    setSelectedFormationType(val);
                    // Auto-assign players for new formation
                    const autoLineup = autoAssignLineup(val, players);
                    setLineup(autoLineup);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FORMATIONS.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Formation Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Visual Field */}
                <Card className="p-4">
                  <div className="text-sm font-medium mb-4">
                    Formation Preview
                  </div>
                  <div
                    className="relative bg-gradient-to-b from-green-600 to-green-700 rounded-lg overflow-hidden"
                    style={{ paddingBottom: "120%" }}
                  >
                    {/* Field lines */}
                    <div className="absolute inset-0">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-12 border-2 border-white/30" />
                      <div className="absolute top-1/2 left-0 right-0 border-t-2 border-white/30" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-white/30" />
                    </div>

                    {/* Player positions */}
                    {FORMATION_POSITIONS[selectedFormationType]?.map(
                      (pos, idx) => {
                        const playerAtPosition = lineup.find(
                          (lp) => lp.grid_x === pos.x && lp.grid_y === pos.y,
                        );

                        return (
                          <div
                            key={idx}
                            className="absolute w-12 h-12 -translate-x-1/2 -translate-y-1/2"
                            style={{
                              left: `${pos.x}%`,
                              top: `${pos.y}%`,
                            }}
                          >
                            <div
                              className={`w-full h-full rounded-full flex items-center justify-center text-xs font-bold ${
                                playerAtPosition
                                  ? "bg-blue-500 text-white"
                                  : "bg-white/50 text-gray-700"
                              }`}
                            >
                              {playerAtPosition
                                ? playerAtPosition.player?.jersey_number || "?"
                                : idx + 1}
                            </div>
                            {playerAtPosition && (
                              <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-white bg-black/50 px-1 rounded whitespace-nowrap">
                                {playerAtPosition.player?.name
                                  ?.split(" ")
                                  .pop()
                                  ?.slice(0, 8)}
                              </div>
                            )}
                          </div>
                        );
                      },
                    )}
                  </div>
                </Card>

                {/* Player Selection */}
                <Card className="p-4">
                  <div className="text-sm font-medium mb-4">
                    Assign Players ({lineup.length}/11)
                  </div>
                  <div className="space-y-2 max-h-[600px] overflow-y-auto">
                    {FORMATION_POSITIONS[selectedFormationType]?.map(
                      (pos, idx) => {
                        const playerAtPosition = lineup.find(
                          (lp) => lp.grid_x === pos.x && lp.grid_y === pos.y,
                        );

                        const positionLabel =
                          FORMATION_LABELS[selectedFormationType]?.[idx] ||
                          "POS";

                        return (
                          <div
                            key={idx}
                            className="flex items-center gap-2 p-2 bg-muted rounded-lg"
                          >
                            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                              {idx + 1}
                            </div>
                            <div className="flex-1">
                              <Select
                                value={
                                  playerAtPosition
                                    ? String(playerAtPosition.player_id)
                                    : ""
                                }
                                onValueChange={(val) =>
                                  handlePlayerSelect(
                                    idx,
                                    val ? Number(val) : null,
                                  )
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue
                                    placeholder={`Select ${positionLabel}`}
                                  />
                                </SelectTrigger>
                                <SelectContent>
                                  {players
                                    .filter(
                                      (p) =>
                                        !lineup.some(
                                          (lp) => lp.player_id === p.id,
                                        ) ||
                                        p.id === playerAtPosition?.player_id,
                                    )
                                    .map((p) => (
                                      <SelectItem
                                        key={p.id}
                                        value={String(p.id)}
                                      >
                                        #{p.jersey_number} {p.name} (
                                        {p.position})
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            {playerAtPosition && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handlePlayerSelect(idx, null)}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        );
                      },
                    )}
                  </div>
                </Card>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowFormationDialog(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveFormation} disabled={saving}>
                {saving ? (
                  "Saving..."
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Formation
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
