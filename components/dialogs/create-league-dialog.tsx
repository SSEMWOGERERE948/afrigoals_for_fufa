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
import { Textarea } from "@/components/ui/textarea";
import { createLeague } from "@/core/service";
import { CreateLeagueRequest } from "@/types/service";
import { Loader2, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CreateLeagueDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateLeagueDialog({
  open,
  onClose,
  onSuccess,
}: CreateLeagueDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateLeagueRequest>({
    name: "",
    country: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await createLeague(formData);

      if (response.success) {
        toast({
          title: "Success",
          description: "League created successfully",
        });
        onSuccess();
        setFormData({
          name: "",
          country: "",
          description: "",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to create league",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            Create New League
          </DialogTitle>
          <DialogDescription>
            Add a new league to the Afrigoals platform
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="Name">League Name *</Label>
            <Input
              id="Name"
              name="name"
              placeholder="e.g., Nigerian Premier League"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="Country">Country *</Label>
            <Input
              id="Country"
              name="country"
              placeholder="e.g., Nigeria"
              value={formData.country}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="Description">Description *</Label>
            <Textarea
              id="Description"
              name="description"
              placeholder="Brief description of the league..."
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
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
                "Create League"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
