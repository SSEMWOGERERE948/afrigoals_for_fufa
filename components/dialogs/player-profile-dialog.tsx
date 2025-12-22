"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User as UserIcon, Pencil, Trash2 } from "lucide-react";

type AnyPlayer = any;

function s(v: unknown) {
  return typeof v === "string" ? v : "";
}
function n(v: unknown) {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}

export function PlayerProfileDialog({
  open,
  onClose,
  player,
  onEdit,
  onDelete,
  deleting,
}: {
  open: boolean;
  onClose: () => void;
  player: AnyPlayer | null;
  onEdit: (player: AnyPlayer) => void;
  onDelete: (player: AnyPlayer) => void;
  deleting?: boolean;
}) {
  if (!player) return null;

  const name = s(player.Name ?? player.name);
  const jersey = s(
    player.JerseyNumber ?? player.jersey_number ?? player.jerseyNumber,
  );
  const position = s(player.Position ?? player.position);
  const nationality = s(player.Nationality ?? player.nationality);
  const uuid = s(player.UUID ?? player.uuid);
  const clubId = n(player.ClubID ?? player.club_id);

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-primary" />
            </div>
            Player Profile
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white text-lg font-bold">
            {jersey || "—"}
          </div>

          <div className="flex-1">
            <div className="text-xl font-semibold">
              {name || "Unnamed Player"}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="secondary">Jersey: {jersey || "—"}</Badge>
              <Badge variant="outline">{position || "Unknown position"}</Badge>
            </div>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">Nationality</span>
            <span className="font-medium">{nationality || "N/A"}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">Club ID</span>
            <span className="font-medium">{clubId || "N/A"}</span>
          </div>
          <div className="sm:col-span-2 flex justify-between gap-3">
            <span className="text-muted-foreground">UUID</span>
            <span className="font-medium truncate max-w-[340px]">
              {uuid || "N/A"}
            </span>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>

          <Button
            variant="secondary"
            onClick={() => onEdit(player)}
            className="gap-2"
          >
            <Pencil className="w-4 h-4" />
            Edit
          </Button>

          <Button
            variant="destructive"
            onClick={() => onDelete(player)}
            className="gap-2"
            disabled={!!deleting}
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
