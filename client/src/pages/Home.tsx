import { useState, useCallback } from "react";
import { SidebarProvider, Sidebar, SidebarContent, SidebarTrigger, SidebarHeader, SidebarFooter } from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { MapControlPanel, DEFAULT_PARAMS } from "@/components/MapControlPanel";
import { ASCIIMapDisplay } from "@/components/ASCIIMapDisplay";
import { LegendPanel } from "@/components/LegendPanel";
import { LevelNavigation } from "@/components/LevelNavigation";
import { PresetsPanel } from "@/components/PresetsPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { generateAllMaps } from "@/lib/mapGenerator";
import type { MapParameters, MapLevel, GeneratedMap } from "@shared/schema";
import { Globe } from "lucide-react";

export default function Home() {
  const { toast } = useToast();
  const [parameters, setParameters] = useState<MapParameters>(DEFAULT_PARAMS);
  const [maps, setMaps] = useState<Map<MapLevel, GeneratedMap>>(new Map());
  const [currentLevel, setCurrentLevel] = useState<MapLevel>("surface");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    
    setTimeout(() => {
      try {
        const generatedMaps = generateAllMaps(parameters);
        setMaps(generatedMaps);
        setCurrentLevel("surface");
        toast({
          title: "Map Generated",
          description: `Created ${generatedMaps.size} levels with ${parameters.terrainType} terrain`,
        });
      } catch (error) {
        toast({
          title: "Generation Failed",
          description: "An error occurred while generating the map",
          variant: "destructive",
        });
      } finally {
        setIsGenerating(false);
      }
    }, 100);
  }, [parameters, toast]);

  const handleRandomize = useCallback(() => {
    const randomParams: MapParameters = {
      width: 32 + Math.floor(Math.random() * 6) * 16,
      height: 32 + Math.floor(Math.random() * 6) * 16,
      terrainType: ["island", "continent", "archipelago", "volcanic", "arctic"][
        Math.floor(Math.random() * 5)
      ] as MapParameters["terrainType"],
      featureDensity: ["sparse", "medium", "dense"][
        Math.floor(Math.random() * 3)
      ] as MapParameters["featureDensity"],
      octaves: 2 + Math.floor(Math.random() * 6),
      persistence: 0.3 + Math.random() * 0.5,
      lacunarity: 1.5 + Math.random() * 2,
      seed: Math.floor(Math.random() * 1000000),
    };
    setParameters(randomParams);
  }, []);

  const handleReset = useCallback(() => {
    setParameters(DEFAULT_PARAMS);
  }, []);

  const handleExport = useCallback(() => {
    const currentMap = maps.get(currentLevel);
    if (!currentMap) {
      toast({
        title: "No Map to Export",
        description: "Generate a map first before exporting",
        variant: "destructive",
      });
      return;
    }

    const mapText = currentMap.tiles.map((row) => row.map((t) => t.char).join("")).join("\n");
    const header = `# Procedural Map - ${currentLevel.toUpperCase()}\n# Terrain: ${currentMap.parameters.terrainType}\n# Size: ${currentMap.width}x${currentMap.height}\n# Seed: ${currentMap.parameters.seed}\n\n`;

    const blob = new Blob([header + mapText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `map-${currentLevel}-${currentMap.parameters.seed}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Map Exported",
      description: `Saved ${currentLevel} map as text file`,
    });
  }, [maps, currentLevel, toast]);

  const currentMap = maps.get(currentLevel) ?? null;

  const sidebarStyle = {
    "--sidebar-width": "320px",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="border-b p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Map Generator</h1>
                <p className="text-xs text-muted-foreground">Procedural Terrain</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <ScrollArea className="h-full">
              <MapControlPanel
                parameters={parameters}
                onParametersChange={setParameters}
                onGenerate={handleGenerate}
                onRandomize={handleRandomize}
                onReset={handleReset}
                onExport={handleExport}
                isGenerating={isGenerating}
              />
              <div className="px-4 pb-4">
                <PresetsPanel
                  currentParameters={parameters}
                  onLoadPreset={setParameters}
                />
              </div>
            </ScrollArea>
          </SidebarContent>
          <SidebarFooter className="border-t p-4">
            <p className="text-xs text-muted-foreground text-center">
              Powered by Perlin Noise
            </p>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="flex h-14 items-center justify-between gap-4 border-b px-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <span className="text-sm font-medium text-muted-foreground">
                {currentMap
                  ? `${currentMap.parameters.terrainType} - ${currentLevel}`
                  : "No map generated"}
              </span>
            </div>
            <ThemeToggle />
          </header>

          <div className="flex flex-1 overflow-hidden">
            <main className="flex-1 overflow-hidden p-4">
              <ASCIIMapDisplay map={currentMap} isGenerating={isGenerating} />
            </main>

            <aside className="hidden w-64 flex-col gap-4 overflow-y-auto border-l p-4 lg:flex">
              <LevelNavigation
                currentLevel={currentLevel}
                maps={maps}
                onLevelChange={setCurrentLevel}
              />
              <LegendPanel currentLevel={currentLevel} />
            </aside>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
