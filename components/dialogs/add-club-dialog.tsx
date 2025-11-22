"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addClubToLeague, listClubs } from "@/core/service";
import { Loader2, Building2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Club } from "@/types/service";
import { useEffect } from "react";

interface AddClubDialogProps {
  open: boolean;
  leagueId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddClubDialog({
  open,
  leagueId,
  onClose,
  onSuccess,
}: AddClubDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [allClubs, setAllClubs] = useState<Club[]>([]);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);

  useEffect(() => {
    if (open) {
      loadClubs();
    }
  }, [open]);

  const loadClubs = async () => {
    try {
      const response = await listClubs();
      if (response.success) {
        setAllClubs(response.data);
      }
    } catch (error) {
      console.error("Failed to load clubs:", error);
    }
  };

  const filteredClubs = allClubs.filter((club) =>
    club.Name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSubmit = async () => {
    if (!selectedClub) return;

    setLoading(true);
    try {
      const response = await addClubToLeague({
        ClubID: selectedClub.ID,
        LeagueID: leagueId,
      });

      if (response.success) {
        toast({
          title: "Success",
          description: `${selectedClub.Name} added to league successfully`,
        });
        onSuccess();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error.response?.data?.error || "Failed to add club to league",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            Add Club to League
          </DialogTitle>
          <DialogDescription>
            Search and select a club to invite to your league
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Search Clubs</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by club name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-2 border border-border rounded-lg p-2">
            {filteredClubs.length > 0 ? (
              filteredClubs.map((club) => (
                <button
                  key={club.ID}
                  onClick={() => setSelectedClub(club)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedClub?.ID === club.ID
                      ? "bg-primary/10 border-2 border-primary"
                      : "bg-muted/40 hover:bg-muted/60 border-2 border-transparent"
                  }`}
                >
                  <div className="font-medium">{club.Name}</div>
                  <div className="text-sm text-muted-foreground">
                    ID: {club.ID}
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No clubs found
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={loading || !selectedClub}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Club"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
