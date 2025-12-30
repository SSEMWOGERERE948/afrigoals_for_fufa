"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import AddPlayerDialog from "@/components/dialogs/add-player-dialog";
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  MoreVertical,
  User as UserIcon,
  ArrowLeft,
} from "lucide-react";
import { getClubPlayers, getClubByID } from "@/core/service";
import type { Player, Club } from "@/types/service";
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
import { useToast } from "@/hooks/use-toast";

function getUserFromLocalStorage() {
  try {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export default function ClubPlayersPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const clubId = Number(params.id);

  const [club, setClub] = useState<Club | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [positionFilter, setPositionFilter] = useState<string>("all");
  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    if (!clubId || isNaN(clubId)) {
      toast({
        title: "Error",
        description: "Invalid club ID",
        variant: "destructive",
      });
      router.push("/dashboard/club-manager");
      return;
    }

    // Check if user can manage this club
    const user = getUserFromLocalStorage();
    if (user) {
      const userClubId = user?.club_id ?? user?.ClubID ?? user?.clubId;
      const isAdmin = user.role === "afrigoals_admin" || user.role === "league";
      const isClubManager =
        user.role === "club_manager" && Number(userClubId) === clubId;
      setCanManage(isAdmin || isClubManager);
    }

    loadClubData();
    loadPlayers();
  }, [clubId]);

  useEffect(() => {
    filterPlayers();
  }, [players, searchQuery, positionFilter]);

  const loadClubData = async () => {
    try {
      const response = await getClubByID(clubId);
      if (response?.success) {
        setClub(response.data);
      }
    } catch (error) {
      console.error("Failed to load club data:", error);
      toast({
        title: "Error",
        description: "Failed to load club information",
        variant: "destructive",
      });
    }
  };

  const loadPlayers = async () => {
    setLoading(true);
    try {
      const response = await getClubPlayers(clubId);
      if (response?.success) {
        setPlayers(response.data);
      }
    } catch (error) {
      console.error("Failed to load players:", error);
      toast({
        title: "Error",
        description: "Failed to load players",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterPlayers = () => {
    let filtered = [...players];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (player) =>
          player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          player.nationality?.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Position filter
    if (positionFilter !== "all") {
      filtered = filtered.filter(
        (player) => player.position === positionFilter,
      );
    }

    setFilteredPlayers(filtered);
  };

  const positions = [
    "Goalkeeper",
    "Defender",
    "Midfielder",
    "Forward",
    "Left Back",
    "Right Back",
    "Center Back",
    "Defensive Midfielder",
    "Attacking Midfielder",
    "Winger",
    "Striker",
  ];

  const getPositionColor = (position: string) => {
    const colors: Record<string, string> = {
      Goalkeeper:
        "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      Defender: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      Midfielder:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      Forward: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      "Left Back":
        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      "Right Back":
        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      "Center Back":
        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      "Defensive Midfielder":
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      "Attacking Midfielder":
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      Winger: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      Striker: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    };
    return (
      colors[position] ||
      "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    );
  };

  const getPositionCount = (positionType: string) => {
    switch (positionType) {
      case "Goalkeeper":
        return players.filter((p) => p.position === "Goalkeeper").length;
      case "Defender":
        return players.filter(
          (p) =>
            p.position === "Defender" ||
            p.position === "Left Back" ||
            p.position === "Right Back" ||
            p.position === "Center Back",
        ).length;
      case "Midfielder":
        return players.filter(
          (p) =>
            p.position === "Midfielder" ||
            p.position === "Defensive Midfielder" ||
            p.position === "Attacking Midfielder",
        ).length;
      case "Forward":
        return players.filter(
          (p) =>
            p.position === "Forward" ||
            p.position === "Winger" ||
            p.position === "Striker",
        ).length;
      default:
        return 0;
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent mb-2">
                {club?.name || "Club"} Players
              </h1>
              <p className="text-muted-foreground">
                {canManage
                  ? "Manage your team roster and player information"
                  : "View team roster and player statistics"}
              </p>
            </div>

            {canManage && (
              <Button
                onClick={() => setShowAddPlayer(true)}
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Player
              </Button>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Players</p>
                <p className="text-2xl font-bold">{players.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-purple-500/10">
                <UserIcon className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Goalkeepers</p>
                <p className="text-2xl font-bold">
                  {getPositionCount("Goalkeeper")}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10">
                <UserIcon className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Defenders</p>
                <p className="text-2xl font-bold">
                  {getPositionCount("Defender")}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-green-500/10">
                <UserIcon className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Midfielders</p>
                <p className="text-2xl font-bold">
                  {getPositionCount("Midfielder")}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search players by name or nationality..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={positionFilter} onValueChange={setPositionFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Positions</SelectItem>
                {positions.map((position) => (
                  <SelectItem key={position} value={position}>
                    {position}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Players Grid */}
        {filteredPlayers.length === 0 ? (
          <Card className="p-12">
            <div className="text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No players found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || positionFilter !== "all"
                  ? "Try adjusting your filters"
                  : "This club doesn't have any players yet"}
              </p>
              {canManage && !searchQuery && positionFilter === "all" && (
                <Button onClick={() => setShowAddPlayer(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Player
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlayers.map((player) => (
              <Card
                key={player.uuid}
                className="overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center text-white text-xl font-bold">
                        {player.jersey_number}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{player.name}</h3>
                        <Badge className={getPositionColor(player.position)}>
                          {player.position}
                        </Badge>
                      </div>
                    </div>

                    {canManage && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Player
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove Player
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Nationality:
                      </span>
                      <span className="font-medium">{player.nationality}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Age:</span>
                      <span className="font-medium">
                        {player.date_of_birth
                          ? new Date().getFullYear() -
                            new Date(player.date_of_birth).getFullYear()
                          : "N/A"}
                      </span>
                    </div>
                    {player.stats && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Goals:</span>
                          <span className="font-medium">
                            {player.stats.goals || 0}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Assists:
                          </span>
                          <span className="font-medium">
                            {player.stats.assists || 0}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Matches:
                          </span>
                          <span className="font-medium">
                            {player.stats.matches || 0}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Add Player Dialog - only show if user can manage */}
        {canManage && (
          <AddPlayerDialog
            open={showAddPlayer}
            onClose={() => setShowAddPlayer(false)}
            onSuccess={() => {
              setShowAddPlayer(false);
              loadPlayers();
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
