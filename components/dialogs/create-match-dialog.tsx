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
import { createMatch } from "@/core/service";
import { CreateMatchRequest, Club } from "@/types/service";
import { Loader2, CalendarDays } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CreateMatchDialogProps {
  open: boolean;
  clubs: Club[];
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateMatchDialog({
  open,
  clubs,
  onClose,
  onSuccess,
}: CreateMatchDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateMatchRequest>({
    HomeClubID: 0,
    AwayClubID: 0,
    Date: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.HomeClubID === formData.AwayClubID) {
      toast({
        title: "Error",
        description: "Home and away clubs must be different",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await createMatch(formData);

      if (response.success) {
        toast({
          title: "Success",
          description: "Match scheduled successfully",
        });
        onSuccess();
        setFormData({
          HomeClubID: 0,
          AwayClubID: 0,
          Date: "",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to create match",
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
            <CalendarDays className="w-5 h-5 text-primary" />
            Schedule New Match
          </DialogTitle>
          <DialogDescription>
            Create a new fixture between two clubs in your league
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="HomeClubID">Home Club *</Label>
            <Select
              value={formData.HomeClubID.toString()}
              onValueChange={(value) =>
                setFormData({ ...formData, HomeClubID: parseInt(value) })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select home club" />
              </SelectTrigger>
              <SelectContent>
                {clubs.map((club) => (
                  <SelectItem key={club.ID} value={club.ID.toString()}>
                    {club.Name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="AwayClubID">Away Club *</Label>
            <Select
              value={formData.AwayClubID.toString()}
              onValueChange={(value) =>
                setFormData({ ...formData, AwayClubID: parseInt(value) })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select away club" />
              </SelectTrigger>
              <SelectContent>
                {clubs.map((club) => (
                  <SelectItem key={club.ID} value={club.ID.toString()}>
                    {club.Name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="Date">Match Date & Time *</Label>
            <Input
              id="Date"
              name="Date"
              type="datetime-local"
              value={formData.Date}
              onChange={(e) =>
                setFormData({ ...formData, Date: e.target.value })
              }
              required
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
                  Creating...
                </>
              ) : (
                "Schedule Match"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
