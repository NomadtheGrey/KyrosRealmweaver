import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { LEGEND } from "@/lib/mapGenerator";
import type { MapLevel } from "@shared/schema";

interface LegendPanelProps {
  currentLevel: MapLevel;
}

const CATEGORY_ORDER = ["Connection", "Surface", "Subterranean", "Dungeon"];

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

export function LegendPanel({ currentLevel }: LegendPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    Connection: true,
    Surface: currentLevel === "surface",
    Subterranean: currentLevel === "subterranean",
    Dungeon: currentLevel === "dungeon",
  });

  const legendByCategory = Object.entries(LEGEND).reduce((acc, [type, info]) => {
    if (!acc[info.category]) acc[info.category] = [];
    acc[info.category].push({ type, ...info });
    return acc;
  }, {} as Record<string, Array<{ type: string; char: string; description: string; category: string }>>);

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  return (
    <Card className="w-full">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-lg font-medium">Legend</h3>
          </div>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-legend-toggle">
              {isOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="flex flex-col gap-3 pt-0">
            {CATEGORY_ORDER.map((category) => {
              const items = legendByCategory[category];
              if (!items) return null;

              return (
                <Collapsible
                  key={category}
                  open={expandedCategories[category]}
                  onOpenChange={() => toggleCategory(category)}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 px-2 text-sm"
                      data-testid={`button-category-${category.toLowerCase()}`}
                    >
                      {expandedCategories[category] ? (
                        <ChevronDown className="h-3 w-3" />
                      ) : (
                        <ChevronUp className="h-3 w-3" />
                      )}
                      {category}
                      <span className="ml-auto text-xs text-muted-foreground">
                        {items.length}
                      </span>
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="grid grid-cols-2 gap-1 pl-4 pt-1">
                      {items.map(({ type, char, description }) => {
                        const colors = TILE_COLORS[type] || { light: "#888", dark: "#aaa" };
                        return (
                          <div
                            key={type}
                            className="flex items-center gap-2 text-sm"
                          >
                            <span
                              className="font-mono text-base w-5 text-center dark:hidden"
                              style={{ color: colors.light }}
                            >
                              {char}
                            </span>
                            <span
                              className="hidden dark:inline font-mono text-base w-5 text-center"
                              style={{ color: colors.dark }}
                            >
                              {char}
                            </span>
                            <span className="text-xs text-muted-foreground truncate">
                              {description}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
