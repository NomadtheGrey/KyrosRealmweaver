import { useState, useRef, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { GeneratedMap, MapTile } from "@shared/schema";

interface ASCIIMapDisplayProps {
  map: GeneratedMap | null;
  isGenerating: boolean;
}

const TILE_COLORS: Record<string, { light: string; dark: string }> = {
  deep_water: { light: "#1e40af", dark: "#3b82f6" },
  shallow_water: { light: "#3b82f6", dark: "#60a5fa" },
  beach: { light: "#fcd34d", dark: "#fbbf24" },
  grass: { light: "#22c55e", dark: "#4ade80" },
  forest: { light: "#15803d", dark: "#22c55e" },
  dense_forest: { light: "#14532d", dark: "#166534" },
  hill: { light: "#a3a3a3", dark: "#d4d4d4" },
  mountain: { light: "#6b7280", dark: "#9ca3af" },
  peak: { light: "#f5f5f5", dark: "#ffffff" },
  river: { light: "#0ea5e9", dark: "#38bdf8" },
  snow: { light: "#e5e7eb", dark: "#f9fafb" },
  ice: { light: "#bfdbfe", dark: "#dbeafe" },
  lava: { light: "#dc2626", dark: "#ef4444" },
  volcano: { light: "#7f1d1d", dark: "#991b1b" },
  wall: { light: "#525252", dark: "#737373" },
  floor: { light: "#d4d4d4", dark: "#a3a3a3" },
  underground_water: { light: "#164e63", dark: "#0891b2" },
  stalactite: { light: "#78716c", dark: "#a8a29e" },
  stalagmite: { light: "#78716c", dark: "#a8a29e" },
  crystal: { light: "#c026d3", dark: "#e879f9" },
  chasm: { light: "#0a0a0a", dark: "#1a1a1a" },
  mushroom: { light: "#7c3aed", dark: "#a78bfa" },
  dungeon_wall: { light: "#44403c", dark: "#57534e" },
  dungeon_floor: { light: "#a8a29e", dark: "#d6d3d1" },
  corridor: { light: "#78716c", dark: "#a8a29e" },
  door: { light: "#b45309", dark: "#d97706" },
  chest: { light: "#ca8a04", dark: "#eab308" },
  trap: { light: "#dc2626", dark: "#ef4444" },
  altar: { light: "#6366f1", dark: "#818cf8" },
  pillar: { light: "#a3a3a3", dark: "#d4d4d4" },
  stairs_down: { light: "#059669", dark: "#10b981" },
  stairs_up: { light: "#0ea5e9", dark: "#38bdf8" },
  cave_entrance: { light: "#1f2937", dark: "#374151" },
  portal: { light: "#9333ea", dark: "#a855f7" },
};

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const BASE_FONT_SIZE = 12;
const BASE_LINE_HEIGHT = 1.2;

export function ASCIIMapDisplay({ map, isGenerating }: ASCIIMapDisplayProps) {
  const [zoomIndex, setZoomIndex] = useState(2);
  const containerRef = useRef<HTMLDivElement>(null);

  const zoom = ZOOM_LEVELS[zoomIndex];
  const fontSize = BASE_FONT_SIZE * zoom;

  const zoomIn = () => setZoomIndex((i) => Math.min(i + 1, ZOOM_LEVELS.length - 1));
  const zoomOut = () => setZoomIndex((i) => Math.max(i - 1, 0));
  const resetZoom = () => setZoomIndex(2);

  const coloredRows = useMemo(() => {
    if (!map) return null;
    
    return map.tiles.map((row, y) => (
      <div key={y} className="flex">
        {row.map((tile, x) => {
          const colors = TILE_COLORS[tile.type] || { light: "#888", dark: "#aaa" };
          return (
            <span
              key={x}
              className="inline-block text-center dark:hidden"
              style={{
                width: `${fontSize * 0.6}px`,
                color: colors.light,
              }}
              title={`${tile.type} (${x}, ${y})`}
            >
              {tile.char}
            </span>
          );
        })}
        {row.map((tile, x) => {
          const colors = TILE_COLORS[tile.type] || { light: "#888", dark: "#aaa" };
          return (
            <span
              key={`dark-${x}`}
              className="hidden dark:inline-block text-center"
              style={{
                width: `${fontSize * 0.6}px`,
                color: colors.dark,
              }}
              title={`${tile.type} (${x}, ${y})`}
            >
              {tile.char}
            </span>
          );
        })}
      </div>
    ));
  }, [map, fontSize]);

  if (isGenerating) {
    return (
      <Card className="flex flex-1 items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Generating terrain...</p>
        </div>
      </Card>
    );
  }

  if (!map) {
    return (
      <Card className="flex flex-1 items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4 text-center px-4">
          <div className="text-6xl font-mono text-muted-foreground">^~T</div>
          <h3 className="text-lg font-medium">No Map Generated</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Adjust the parameters and click "Generate Map" to create a procedural terrain map
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b p-2">
        <div className="text-sm text-muted-foreground">
          {map.width}x{map.height} • {map.parameters.terrainType} • {map.level}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={zoomOut}
            disabled={zoomIndex === 0}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="min-w-[4rem] text-center text-sm text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={zoomIn}
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={resetZoom}
            data-testid="button-zoom-reset"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1" ref={containerRef}>
        <div
          className="p-4 font-mono select-none"
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: BASE_LINE_HEIGHT,
          }}
          data-testid="map-display"
        >
          {coloredRows}
        </div>
      </ScrollArea>
    </Card>
  );
}
