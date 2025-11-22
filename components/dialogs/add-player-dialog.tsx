// components/dialogs/add-player-dialog.tsx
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createPlayer } from "@/core/service";
import { CreatePlayerRequest } from "@/types/service";
import { Loader2, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AddPlayerDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddPlayerDialog({
  open,
  onClose,
  onSuccess,
}: AddPlayerDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreatePlayerRequest>({
    ClubID: 0,
    Name: "",
    JerseyNumber: 0,
    Position: "",
    DateOfBirth: "",
    Nationality: "",
    PhotoURL: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        toast({
          title: "Error",
          description: "User session not found",
          variant: "destructive",
        });
        return;
      }

      const user = JSON.parse(userStr);
      const clubId = user.ClubID;

      if (!clubId) {
        toast({
          title: "Error",
          description: "No club found for your account",
          variant: "destructive",
        });
        return;
      }

      const response = await createPlayer({
        ...formData,
        ClubID: clubId,
        JerseyNumber: Number(formData.JerseyNumber),
      });

      if (response.success) {
        toast({
          title: "Success",
          description: "Player added successfully",
        });
        onSuccess();
        // Reset form
        setFormData({
          ClubID: 0,
          Name: "",
          JerseyNumber: 0,
          Position: "",
          DateOfBirth: "",
          Nationality: "",
          PhotoURL: "",
        });
      }
    } catch (error: any) {
      console.error("Failed to add player:", error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to add player",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Add New Player
          </DialogTitle>
          <DialogDescription>
            Add a new player to your squad. Fill in all the required
            information.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="Name">Player Name *</Label>
            <Input
              id="Name"
              name="Name"
              placeholder="e.g., Mohamed Salah"
              value={formData.Name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="JerseyNumber">Jersey Number *</Label>
              <Input
                id="JerseyNumber"
                name="JerseyNumber"
                type="number"
                min="1"
                max="99"
                placeholder="e.g., 10"
                value={formData.JerseyNumber || ""}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="Position">Position *</Label>
              <Select
                value={formData.Position}
                onValueChange={(value) =>
                  setFormData({ ...formData, Position: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select position" />
                </SelectTrigger>
                <SelectContent>
                  {positions.map((position) => (
                    <SelectItem key={position} value={position}>
                      {position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="DateOfBirth">Date of Birth *</Label>
            <Input
              id="DateOfBirth"
              name="DateOfBirth"
              type="date"
              value={formData.DateOfBirth}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="Nationality">Nationality *</Label>
            <Input
              id="Nationality"
              name="Nationality"
              placeholder="e.g., Egypt"
              value={formData.Nationality}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="PhotoURL">Photo URL (Optional)</Label>
            <Input
              id="PhotoURL"
              name="PhotoURL"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={formData.PhotoURL}
              onChange={handleChange}
            />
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
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Player"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
