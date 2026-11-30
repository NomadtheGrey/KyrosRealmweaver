import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Save, Bookmark, Trash2 } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MapPreset, MapParameters } from "@shared/schema";

interface PresetsPanelProps {
  currentParameters: MapParameters;
  onLoadPreset: (params: MapParameters) => void;
}

export function PresetsPanel({ currentParameters, onLoadPreset }: PresetsPanelProps) {
  const { toast } = useToast();
  const [newPresetName, setNewPresetName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: presets, isLoading } = useQuery<MapPreset[]>({
    queryKey: ["/api/presets"],
  });

  const createPresetMutation = useMutation({
    mutationFn: async (data: { name: string; parameters: MapParameters }) => {
      const response = await apiRequest("POST", "/api/presets", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/presets"] });
      setNewPresetName("");
      setDialogOpen(false);
      toast({
        title: "Preset Saved",
        description: "Your map settings have been saved as a preset",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Save",
        description: "Could not save the preset",
        variant: "destructive",
      });
    },
  });

  const deletePresetMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/presets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/presets"] });
      toast({
        title: "Preset Deleted",
        description: "The preset has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Delete",
        description: "Could not delete the preset",
        variant: "destructive",
      });
    },
  });

  const handleSavePreset = () => {
    if (!newPresetName.trim()) return;
    createPresetMutation.mutate({
      name: newPresetName.trim(),
      parameters: currentParameters,
    });
  };

  const handleLoadPreset = (preset: MapPreset) => {
    onLoadPreset(preset.parameters);
    toast({
      title: "Preset Loaded",
      description: `Loaded "${preset.name}" settings`,
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-lg font-medium">Presets</h3>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-save-preset">
              <Save className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Current Settings</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="preset-name">Preset Name</Label>
                <Input
                  id="preset-name"
                  placeholder="My Custom Map"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  data-testid="input-preset-name"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Save your current map settings: {currentParameters.width}x{currentParameters.height},{" "}
                {currentParameters.terrainType}, {currentParameters.featureDensity}
              </p>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" data-testid="button-cancel-save-preset">Cancel</Button>
              </DialogClose>
              <Button
                onClick={handleSavePreset}
                disabled={!newPresetName.trim() || createPresetMutation.isPending}
                data-testid="button-confirm-save-preset"
              >
                {createPresetMutation.isPending ? "Saving..." : "Save Preset"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="h-[180px]">
          {isLoading ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : presets && presets.length > 0 ? (
            <div className="flex flex-col gap-2">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center gap-2 rounded-md border p-2"
                >
                  <Button
                    variant="ghost"
                    className="flex-1 justify-start h-auto py-1 px-2"
                    onClick={() => handleLoadPreset(preset)}
                    data-testid={`button-load-preset-${preset.id}`}
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-sm font-medium">{preset.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {preset.parameters.width}x{preset.parameters.height} • {preset.parameters.terrainType}
                      </span>
                    </div>
                  </Button>
                  {!preset.id.startsWith("default-") && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deletePresetMutation.mutate(preset.id)}
                      disabled={deletePresetMutation.isPending}
                      data-testid={`button-delete-preset-${preset.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No presets saved yet
            </p>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
