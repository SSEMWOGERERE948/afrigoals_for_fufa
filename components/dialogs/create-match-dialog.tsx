"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

import type { Club } from "@/types/service";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clubs: Club[];
};

function toRFC3339WithOffset(datetimeLocal: string, offset = "+03:00"): string {
  if (!datetimeLocal) return "";
  // datetimeLocal is "YYYY-MM-DDTHH:mm"
  return `${datetimeLocal}:00${offset}`;
}

async function createMatchApi(payload: {
  home_club_id: number;
  away_club_id: number;
  date: string;
}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const res = await fetch("http://localhost:6767/api/v1/matches", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    try {
      const j = JSON.parse(text);
      throw new Error(j?.error || j?.message || text);
    } catch {
      throw new Error(text);
    }
  }

  return res.json();
}

export function CreateMatchDialog({ open, onClose, onSuccess, clubs }: Props) {
  const { toast } = useToast();

  const [submitting, setSubmitting] = useState(false);

  const [homeClubId, setHomeClubId] = useState<number | "">("");
  const [awayClubId, setAwayClubId] = useState<number | "">("");
  const [dateLocal, setDateLocal] = useState<string>(""); // "YYYY-MM-DDTHH:mm"

  useEffect(() => {
    if (!open) return;
    // Reset when opening and set a default date/time
    setHomeClubId("");
    setAwayClubId("");

    // ✅ Set default to tomorrow at noon
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(12, 0, 0, 0);
    const formatted = tomorrow.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:mm"
    setDateLocal(formatted);

    setSubmitting(false);
  }, [open]);

  const canSubmit = useMemo(() => {
    const hasValidClubs =
      typeof homeClubId === "number" &&
      typeof awayClubId === "number" &&
      homeClubId > 0 &&
      awayClubId > 0 &&
      homeClubId !== awayClubId;

    const hasValidDate = dateLocal.trim().length > 0;

    console.log("Can submit check:", {
      homeClubId,
      awayClubId,
      dateLocal,
      hasValidClubs,
      hasValidDate,
      result: hasValidClubs && hasValidDate,
    });

    return hasValidClubs && hasValidDate;
  }, [homeClubId, awayClubId, dateLocal]);

  const handleCreate = async () => {
    if (!canSubmit) {
      toast({
        title: "Missing information",
        description:
          "Select Home club, Away club, and date/time (Home and Away must be different).",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        home_club_id: homeClubId as number,
        away_club_id: awayClubId as number,
        date: toRFC3339WithOffset(dateLocal, "+03:00"),
      };

      console.log("Creating match with payload:", payload);

      await createMatchApi(payload);

      toast({
        title: "Match created",
        description: "The match has been created successfully.",
      });

      onSuccess();
      onClose();
    } catch (e: any) {
      console.error("Create match error:", e);
      toast({
        title: "Create match failed",
        description: e?.message ?? "Could not create match",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Match</DialogTitle>
        </DialogHeader>

        {/* Home club */}
        <div className="space-y-2">
          <Label htmlFor="home-club">Home Club</Label>
          <select
            id="home-club"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={homeClubId}
            onChange={(e) =>
              setHomeClubId(e.target.value ? Number(e.target.value) : "")
            }
            disabled={submitting}
          >
            <option value="">Select home club</option>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Away club */}
        <div className="space-y-2 mt-4">
          <Label htmlFor="away-club">Away Club</Label>
          <select
            id="away-club"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={awayClubId}
            onChange={(e) =>
              setAwayClubId(e.target.value ? Number(e.target.value) : "")
            }
            disabled={submitting}
          >
            <option value="">Select away club</option>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {typeof homeClubId === "number" &&
            typeof awayClubId === "number" &&
            homeClubId === awayClubId && (
              <p className="text-xs text-destructive mt-1">
                Home and Away clubs must be different.
              </p>
            )}
        </div>

        {/* Date */}
        <div className="space-y-2 mt-4">
          <Label htmlFor="match-date">Date & Time</Label>
          <input
            id="match-date"
            type="datetime-local"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={dateLocal}
            onChange={(e) => {
              console.log("Date changed to:", e.target.value);
              setDateLocal(e.target.value);
            }}
            disabled={submitting}
            min={new Date().toISOString().slice(0, 16)} // ✅ Prevent past dates
          />
          {dateLocal && (
            <p className="text-xs text-muted-foreground">
              Will be saved as:{" "}
              <span className="font-medium">
                {toRFC3339WithOffset(dateLocal)}
              </span>
            </p>
          )}
        </div>

        {/* Debug info (remove after testing) */}
        <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted rounded">
          <div>Home: {homeClubId || "none"}</div>
          <div>Away: {awayClubId || "none"}</div>
          <div>Date: {dateLocal || "none"}</div>
          <div>Can submit: {canSubmit ? "YES" : "NO"}</div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!canSubmit || submitting}>
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Match"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
