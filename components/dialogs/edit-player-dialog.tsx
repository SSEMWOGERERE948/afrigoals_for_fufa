"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

import type { Player, UpdatePlayerRequest } from "@/types/service";
import { updatePlayer } from "@/core/service";

function parseNumberOrUndefined(v: string): number | undefined {
  const t = v.trim();
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
}

export function EditPlayerDialog({
  open,
  onClose,
  onSuccess,
  player,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  player: Player | null;
}) {
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [jerseyNumber, setJerseyNumber] = useState<string>("");
  const [position, setPosition] = useState("");
  const [nationality, setNationality] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [saving, setSaving] = useState(false);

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
    if (!player) return;
    setName(player.name ?? "");
    setJerseyNumber(player.jersey_number ? String(player.jersey_number) : "");
    setPosition(player.position ?? "");
    setNationality(player.nationality ?? "");
    setDateOfBirth(player.date_of_birth ?? "");
    setPhotoURL(player.photo_url ?? "");
  }, [player]);

  const submit = async () => {
    if (!player) return;

    if (!name.trim()) {
      toast({
        title: "Validation",
        description: "Player name is required",
        variant: "destructive",
      });
      return;
    }

    const jersey = parseNumberOrUndefined(jerseyNumber);
    if (jerseyNumber.trim() && jersey === undefined) {
      toast({
        title: "Validation",
        description: "JerseyNumber must be a valid number",
        variant: "destructive",
      });
      return;
    }

    const payload: UpdatePlayerRequest = {
      name: name.trim(),
      jersey_number: jersey,
      position: position.trim() || undefined,
      nationality: nationality.trim() || undefined,
      date_of_birth: dateOfBirth.trim() || undefined,
      photo_url: photoURL.trim() || undefined,
      // ClubID?: optional; keep unchanged here
    };

    setSaving(true);
    try {
      await updatePlayer(player.id, payload);
      toast({ title: "Updated", description: "Player updated successfully" });
      onSuccess();
    } catch (e) {
      console.error(e);
      toast({
        title: "Error",
        description: "Failed to update player",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Edit Player</DialogTitle>
          <DialogDescription>
            Update player details and save changes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Player name"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Jersey Number</Label>
              <Input
                value={jerseyNumber}
                onChange={(e) => setJerseyNumber(e.target.value)}
                inputMode="numeric"
                placeholder="e.g., 10"
              />
            </div>

            <div className="space-y-2">
              <Label>Position</Label>
              <Select
                value={position || "none"}
                onValueChange={(v) => setPosition(v === "none" ? "" : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not set</SelectItem>
                  {positions.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nationality</Label>
              <Input
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                placeholder="e.g., Ugandan"
              />
            </div>
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                placeholder="YYYY-MM-DD"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Photo URL</Label>
            <Input
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
