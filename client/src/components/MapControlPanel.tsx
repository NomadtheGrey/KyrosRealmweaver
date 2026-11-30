import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight, Shuffle, RotateCcw, Wand2, Download } from "lucide-react";
import type { MapParameters, TerrainType, FeatureDensity } from "@shared/schema";

interface MapControlPanelProps {
  parameters: MapParameters;
  onParametersChange: (params: MapParameters) => void;
  onGenerate: () => void;
  onRandomize: () => void;
  onReset: () => void;
  onExport: () => void;
  isGenerating: boolean;
}

const DEFAULT_PARAMS: MapParameters = {
  width: 64,
  height: 64,
  terrainType: "island",
  featureDensity: "medium",
  octaves: 4,
  persistence: 0.5,
  lacunarity: 2,
};

export function MapControlPanel({
  parameters,
  onParametersChange,
  onGenerate,
  onRandomize,
  onReset,
  onExport,
  isGenerating,
}: MapControlPanelProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const updateParam = <K extends keyof MapParameters>(key: K, value: MapParameters[K]) => {
    onParametersChange({ ...parameters, [key]: value });
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <h2 className="text-lg font-medium">Map Settings</h2>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Label htmlFor="map-size" className="text-sm text-muted-foreground">
              Map Size: {parameters.width}x{parameters.height}
            </Label>
            <Slider
              id="map-size"
              data-testid="slider-map-size"
              min={16}
              max={128}
              step={8}
              value={[parameters.width]}
              onValueChange={([v]) => {
                updateParam("width", v);
                updateParam("height", v);
              }}
            />
          </div>

          <div className="flex flex-col gap-3">
            <Label htmlFor="terrain-type" className="text-sm text-muted-foreground">
              Terrain Type
            </Label>
            <Select
              value={parameters.terrainType}
              onValueChange={(v) => updateParam("terrainType", v as TerrainType)}
            >
              <SelectTrigger id="terrain-type" data-testid="select-terrain-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="island">Island</SelectItem>
                <SelectItem value="continent">Continent</SelectItem>
                <SelectItem value="archipelago">Archipelago</SelectItem>
                <SelectItem value="volcanic">Volcanic</SelectItem>
                <SelectItem value="arctic">Arctic</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-3">
            <Label htmlFor="feature-density" className="text-sm text-muted-foreground">
              Feature Density
            </Label>
            <Select
              value={parameters.featureDensity}
              onValueChange={(v) => updateParam("featureDensity", v as FeatureDensity)}
            >
              <SelectTrigger id="feature-density" data-testid="select-feature-density">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sparse">Sparse</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="dense">Dense</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 px-0"
                data-testid="button-advanced-toggle"
              >
                {advancedOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
                Advanced Noise Settings
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col gap-4 pt-4">
              <div className="flex flex-col gap-3">
                <Label className="text-sm text-muted-foreground">
                  Octaves: {parameters.octaves}
                </Label>
                <Slider
                  data-testid="slider-octaves"
                  min={1}
                  max={8}
                  step={1}
                  value={[parameters.octaves]}
                  onValueChange={([v]) => updateParam("octaves", v)}
                />
              </div>

              <div className="flex flex-col gap-3">
                <Label className="text-sm text-muted-foreground">
                  Persistence: {parameters.persistence.toFixed(2)}
                </Label>
                <Slider
                  data-testid="slider-persistence"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={[parameters.persistence]}
                  onValueChange={([v]) => updateParam("persistence", v)}
                />
              </div>

              <div className="flex flex-col gap-3">
                <Label className="text-sm text-muted-foreground">
                  Lacunarity: {parameters.lacunarity.toFixed(1)}
                </Label>
                <Slider
                  data-testid="slider-lacunarity"
                  min={1}
                  max={4}
                  step={0.1}
                  value={[parameters.lacunarity]}
                  onValueChange={([v]) => updateParam("lacunarity", v)}
                />
              </div>

              <div className="flex flex-col gap-3">
                <Label className="text-sm text-muted-foreground">
                  Seed: {parameters.seed ?? "Random"}
                </Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateParam("seed", Math.floor(Math.random() * 1000000))}
                    data-testid="button-new-seed"
                  >
                    New Seed
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateParam("seed", undefined)}
                    data-testid="button-clear-seed"
                  >
                    Clear
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        <Button
          onClick={onGenerate}
          disabled={isGenerating}
          className="w-full gap-2"
          data-testid="button-generate"
        >
          <Wand2 className="h-4 w-4" />
          {isGenerating ? "Generating..." : "Generate Map"}
        </Button>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={onRandomize}
            className="flex-1 gap-2"
            data-testid="button-randomize"
          >
            <Shuffle className="h-4 w-4" />
            Randomize
          </Button>
          <Button
            variant="secondary"
            onClick={onReset}
            className="flex-1 gap-2"
            data-testid="button-reset"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>

        <Button
          variant="outline"
          onClick={onExport}
          className="w-full gap-2"
          data-testid="button-export"
        >
          <Download className="h-4 w-4" />
          Export as Text
        </Button>
      </div>
    </div>
  );
}

export { DEFAULT_PARAMS };
