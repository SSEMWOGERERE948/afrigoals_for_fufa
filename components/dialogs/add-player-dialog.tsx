// components/dialogs/add-player-dialog.tsx
"use client";

import type React from "react";
import { useState, useEffect } from "react";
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
import { AxiosInstance } from "@/core/baseURL";
import type { CreatePlayerRequest, ApiResponse, Player } from "@/types/service";
import { Loader2, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AddPlayerDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const initialForm: Omit<CreatePlayerRequest, "club_id"> = {
  name: "",
  jersey_number: 0,
  position: "",
  date_of_birth: "",
  nationality: "",
  photo_url: "",
};

function getClubIdFromLocalStorage(): number | null {
  try {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      console.error("No user found in localStorage");
      return null;
    }

    const user = JSON.parse(userStr);
    console.log("User from localStorage:", user);

    const raw = user?.ClubID ?? user?.club_id ?? user?.clubId;
    const clubId = Number(raw);

    if (!Number.isFinite(clubId) || clubId <= 0) {
      console.error("Invalid club ID:", raw);
      return null;
    }

    console.log("Club ID extracted:", clubId);
    return clubId;
  } catch (error) {
    console.error("Error parsing user from localStorage:", error);
    return null;
  }
}

export default function AddPlayerDialog({
  open,
  onClose,
  onSuccess,
}: AddPlayerDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initialForm);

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

  // Debug: Log when dialog state changes
  useEffect(() => {
    console.log("AddPlayerDialog open state:", open);
  }, [open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(initialForm);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("=== FORM SUBMISSION STARTED ===");

    if (loading) {
      console.log("Already loading, skipping submission");
      return;
    }

    setLoading(true);

    try {
      // Get club ID
      const clubId = getClubIdFromLocalStorage();

      if (!clubId) {
        console.error("No club ID found");
        toast({
          title: "Error",
          description: "No club found for your account. Please log in again.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // Build payload
      const payload = {
        club_id: clubId,
        name: formData.name,
        jersey_number: Number(formData.jersey_number),
        position: formData.position,
        date_of_birth: formData.date_of_birth,
        nationality: formData.nationality,
        photo_url: formData.photo_url || "",
      };

      console.log("Payload to send:", payload);

      // Make API call using the club-specific endpoint
      const response = await AxiosInstance.post<ApiResponse<Player>>(
        "/api/v1/clubs/create-player",
        payload,
      );

      console.log("API Response:", response);
      console.log("Response data:", response.data);

      // Check for success
      if (response.data?.success) {
        console.log("Player created successfully:", response.data.data);

        toast({
          title: "Success",
          description: `Player ${formData.name} added successfully!`,
        });

        // Reset form
        setFormData(initialForm);

        // Notify parent to refresh data
        onSuccess();

        // Close dialog
        onClose();
      } else {
        console.error("API returned success=false:", response.data);
        toast({
          title: "Error",
          description: response.data?.message || "Failed to add player",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("=== ERROR CAUGHT ===");
      console.error("Error:", error);
      console.error("Error response:", error?.response);
      console.error("Error response data:", error?.response?.data);
      console.error("Error message:", error?.message);

      // Extract error message
      const errorMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to add player. Please try again.";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      console.log("=== FORM SUBMISSION ENDED ===");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "jersey_number" ? (value === "" ? 0 : Number(value)) : value,
    }));
  };

  const handleDialogChange = (isOpen: boolean) => {
    console.log("Dialog onOpenChange called with:", isOpen);
    if (!isOpen && !loading) {
      onClose();
    }
  };

  // Debug: Log current form data
  useEffect(() => {
    console.log("Current form data:", formData);
  }, [formData]);

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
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
            <Label htmlFor="name">Player Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., Mohamed Salah"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="jersey_number">Jersey Number *</Label>
              <Input
                id="jersey_number"
                name="jersey_number"
                type="number"
                min="1"
                max="99"
                placeholder="e.g., 10"
                value={formData.jersey_number || ""}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">Position *</Label>
              <Select
                value={formData.position}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, position: value }))
                }
                disabled={loading}
                required
              >
                <SelectTrigger id="position">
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
            <Label htmlFor="date_of_birth">Date of Birth *</Label>
            <Input
              id="date_of_birth"
              name="date_of_birth"
              type="date"
              value={formData.date_of_birth}
              onChange={handleChange}
              required
              disabled={loading}
              max={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nationality">Nationality *</Label>
            <Input
              id="nationality"
              name="nationality"
              placeholder="e.g., Egypt"
              value={formData.nationality}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="photo_url">Photo URL (Optional)</Label>
            <Input
              id="photo_url"
              name="photo_url"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={formData.photo_url || ""}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                console.log("Cancel button clicked");
                onClose();
              }}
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
