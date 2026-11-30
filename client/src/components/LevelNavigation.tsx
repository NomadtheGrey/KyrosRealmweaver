import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Layers, Mountain, TreePine, Skull, ArrowUp, ArrowDown } from "lucide-react";
import type { MapLevel, GeneratedMap } from "@shared/schema";

interface LevelNavigationProps {
  currentLevel: MapLevel;
  maps: Map<MapLevel, GeneratedMap>;
  onLevelChange: (level: MapLevel) => void;
}

const LEVEL_INFO: Record<MapLevel, { icon: typeof Mountain; label: string; description: string }> = {
  surface: {
    icon: TreePine,
    label: "Surface",
    description: "Overworld terrain with forests, mountains, and rivers",
  },
  subterranean: {
    icon: Mountain,
    label: "Subterranean",
    description: "Underground caves with crystals and mushrooms",
  },
  dungeon: {
    icon: Skull,
    label: "Dungeon",
    description: "Ancient ruins with treasures and traps",
  },
};

const LEVEL_ORDER: MapLevel[] = ["surface", "subterranean", "dungeon"];

export function LevelNavigation({
  currentLevel,
  maps,
  onLevelChange,
}: LevelNavigationProps) {
  const currentIndex = LEVEL_ORDER.indexOf(currentLevel);
  const currentMap = maps.get(currentLevel);

  const canGoUp = currentIndex > 0;
  const canGoDown = currentIndex < LEVEL_ORDER.length - 1;

  const goUp = () => {
    if (canGoUp) {
      onLevelChange(LEVEL_ORDER[currentIndex - 1]);
    }
  };

  const goDown = () => {
    if (canGoDown) {
      onLevelChange(LEVEL_ORDER[currentIndex + 1]);
    }
  };

  const connectionCount = currentMap?.connections.length ?? 0;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Map Levels</span>
        </div>

        <div className="flex flex-col gap-2">
          {LEVEL_ORDER.map((level) => {
            const info = LEVEL_INFO[level];
            const Icon = info.icon;
            const isActive = level === currentLevel;
            const hasMap = maps.has(level);

            return (
              <Button
                key={level}
                variant={isActive ? "secondary" : "ghost"}
                className={`w-full justify-start gap-3 ${isActive ? "bg-sidebar-accent" : ""}`}
                onClick={() => onLevelChange(level)}
                disabled={!hasMap}
                data-testid={`button-level-${level}`}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1 text-left">{info.label}</span>
                {hasMap && (
                  <Badge variant="secondary" className="text-xs">
                    {maps.get(level)?.connections.length ?? 0}
                  </Badge>
                )}
              </Button>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2"
            onClick={goUp}
            disabled={!canGoUp}
            data-testid="button-go-up"
          >
            <ArrowUp className="h-4 w-4" />
            Go Up
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2"
            onClick={goDown}
            disabled={!canGoDown}
            data-testid="button-go-down"
          >
            <ArrowDown className="h-4 w-4" />
            Go Down
          </Button>
        </div>

        {currentMap && connectionCount > 0 && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              {connectionCount} connection{connectionCount !== 1 ? "s" : ""} to other levels
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
