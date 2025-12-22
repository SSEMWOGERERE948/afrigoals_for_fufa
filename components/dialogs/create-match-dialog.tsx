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
  clubs: Club[]; // pass league clubs here so user can pick Home/Away
};

/**
 * Converts "YYYY-MM-DDTHH:mm" (from datetime-local) to RFC3339 with timezone offset.
 * Example: "2025-12-25T17:45" -> "2025-12-25T17:45:00+03:00"
 *
 * If you want UTC, you can convert to "Z" instead, but +03:00 matches your environment.
 */
function toRFC3339WithOffset(datetimeLocal: string, offset = "+03:00"): string {
  if (!datetimeLocal) return "";
  // datetimeLocal is "YYYY-MM-DDTHH:mm"
  return `${datetimeLocal}:00${offset}`;
}

/**
 * IMPORTANT:
 * Your backend CreateMatch expects:
 * {
 *   home_club_id: number,
 *   away_club_id: number,
 *   date: string (RFC3339 or YYYY-MM-DD)
 * }
 */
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
    // your API seems to return {error:"..."} sometimes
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
    // reset when opening
    setHomeClubId("");
    setAwayClubId("");
    setDateLocal("");
    setSubmitting(false);
  }, [open]);

  const canSubmit = useMemo(() => {
    return (
      typeof homeClubId === "number" &&
      typeof awayClubId === "number" &&
      homeClubId > 0 &&
      awayClubId > 0 &&
      homeClubId !== awayClubId &&
      dateLocal.trim().length > 0
    );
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

      await createMatchApi(payload);

      toast({
        title: "Match created",
        description: "The match has been created successfully.",
      });

      onSuccess();
      onClose();
    } catch (e: any) {
      console.error(e);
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
          <Label>Home Club</Label>
          <select
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={homeClubId}
            onChange={(e) =>
              setHomeClubId(e.target.value ? Number(e.target.value) : "")
            }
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
          <Label>Away Club</Label>
          <select
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={awayClubId}
            onChange={(e) =>
              setAwayClubId(e.target.value ? Number(e.target.value) : "")
            }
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
          <Label>Date & Time</Label>
          <input
            type="datetime-local"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={dateLocal}
            onChange={(e) => setDateLocal(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Saved as RFC3339:{" "}
            <span className="font-medium">
              {dateLocal ? toRFC3339WithOffset(dateLocal) : "—"}
            </span>
          </p>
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
