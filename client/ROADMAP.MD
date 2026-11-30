Here's the detailed roadmap ready for copy/paste:

Kyros Realmweaver - Development Roadmap
Overview
Kyros Realmweaver is a procedural terrain map generator that creates multi-level ASCII maps using Perlin Noise algorithms. Maps are designed for export to game engines that can render tiles, handle player movement, and manage level transitions.

Phase 1: Core Improvements
1.1 Separate Width/Height Controls
Current State: A single slider sets both width and height to the same value (square maps only).

Goal: Add two independent sliders so users can create rectangular maps (e.g., 64x128 for long corridors, 128x32 for wide battlefields).

Implementation: Replace the single "Map Size" slider with "Width" and "Height" sliders. Update schema to validate each independently. Consider increasing max from 128 to 256 for larger maps.

1.2 Editable Seed Input Field
Current State: Seed is hidden in Advanced Settings with only "New Seed" and "Clear" buttons. Users cannot enter a specific seed value.

Goal: Display the current seed prominently and allow users to type in any numeric seed to reproduce a specific map.

Implementation: Replace the button-only interface with a text input field showing the current seed. Include a "Randomize" button next to it. Every generated map should display its seed so users can save/share it.

1.3 Expanded Default Presets
Current State: Only 3 presets exist (Classic Island, Volcanic Wasteland, Frozen Tundra).

Goal: Provide 10-15 curated presets that showcase the full range of terrain types, sizes, and noise settings.

Suggested Presets:

Tiny Dungeon Crawl (32x32, dungeon-focused)
Epic Continent (128x128, continent)
Scattered Archipelago (96x96, archipelago, sparse)
Volcanic Hellscape (64x64, volcanic, dense)
Arctic Expedition (80x80, arctic)
Dense Jungle (64x64, island, dense features)
Desert Wasteland (96x64, continent, sparse)
Crystal Caverns (48x48, subterranean-focused)
Ancient Ruins (56x56, dungeon, specific style)
Haunted Swamp (72x72, new swamp biome)
Phase 2: Biome & Style Expansion
2.1 Surface Biomes
Current State: Surface maps have basic terrain (water, beach, grass, forest, mountain) with variations for island/continent/volcanic/arctic.

Goal: Introduce distinct biome types that affect terrain generation, colors, and tile distribution.

New Biomes:

Biome	Description	Key Features
Desert	Arid sandy terrain	Dunes, oases, rocky outcrops, cacti
Savanna	Dry grasslands	Scattered trees, watering holes, tall grass
Swamp/Marsh	Waterlogged wetlands	Murky water, reeds, dead trees, fog
Jungle	Dense tropical forest	Thick canopy, vines, rivers, ruins
Tundra	Frozen plains	Permafrost, sparse vegetation, ice patches
Plains	Open grasslands	Rolling hills, wildflowers, few trees
Badlands	Eroded rocky terrain	Canyons, mesas, dried riverbeds
Coastal Cliffs	Seaside bluffs	Cliffs, sea stacks, caves, beaches
2.2 Subterranean Styles
Current State: Single cave style with stalactites, underground pools, crystals, and mushrooms.

Goal: Multiple distinct underground environments with different aesthetics and features.

New Styles:

Style	Description	Key Features
Natural Caves	Organic limestone caverns	Stalactites, pools, bats, narrow passages
Crystal Caverns	Gem-encrusted chambers	Glowing crystals, reflective surfaces, mineral veins
Fungal Depths	Mushroom-dominated ecosystem	Giant fungi, spore clouds, bioluminescence
Flooded Tunnels	Partially submerged passages	Deep water, islands, underwater currents
Lava Tubes	Volcanic underground	Lava flows, obsidian, heat vents, ash
Frozen Caverns	Ice-covered underground	Frozen lakes, icicles, slippery floors
Ancient Mines	Abandoned excavations	Minecart tracks, support beams, ore veins
2.3 Dungeon Styles
Current State: Single procedural dungeon with rooms, corridors, doors, and basic features.

Goal: Diverse architectural styles reflecting different origins, purposes, and histories.

New Styles:

Style	Description	Key Features
Castle/Fortress	Military stronghold	Barracks, armory, throne room, battlements
Ancient Ruins	Crumbling civilization	Broken walls, overgrown areas, collapsed sections
Temple/Church	Sacred spaces	Altars, pews, vestry, bell tower, crypts
Crypt/Catacombs	Burial grounds	Tombs, sarcophagi, bone piles, memorial halls
Prison/Dungeon	Confinement facility	Cells, torture chamber, guard posts, drainage
Sewer System	Underground waterworks	Channels, grates, maintenance rooms, filth
Mine/Quarry	Resource extraction	Tunnels, ore carts, elevator shafts, storage
Wizard Tower	Arcane residence	Library, laboratory, summoning circle, observatory
Layered Temple	Multi-era occupation	Original architecture with signs of multiple subsequent inhabitants (bandits, cultists, monsters) leaving their marks
Layered History Concept: Some dungeon styles (especially temples/ruins) should show evidence of multiple eras of use. For example:

Base layer: Original marble temple construction
Second layer: Barbarian occupation (crude repairs, animal bones)
Third layer: Cult takeover (dark altars, ritual circles)
Current layer: Monster lair (nests, webs, debris)
Phase 3: Room & Area System
3.1 Tile-to-Room Grouping
Current State: Tiles are independent; there's no concept of "this tile belongs to room #5."

Goal: Group tiles into named regions (rooms, corridors, outdoor areas) so each tile knows what area it belongs to.

Data Structure:

interface AreaDefinition {
  id: string;
  name: string;                    // "Grand Hall", "Cell Block A", "Forest Clearing"
  type: "room" | "corridor" | "outdoor" | "transition";
  style?: string;                  // "throne_room", "prison_cell", "cave_chamber"
  tiles: Array<{x: number, y: number}>;
  connections: string[];           // IDs of connected areas
  description?: string;            // Manual or AI-generated
  metadata?: Record<string, any>;  // Custom properties for game logic
}
Implementation Notes:

During generation, use flood-fill or room-detection algorithms to identify contiguous regions
Assign each tile a areaId property linking to its parent area
Corridors connecting rooms should be their own areas
Outdoor maps can group by terrain type (forest section, beach section)
3.2 Area Description System
Current State: No descriptions; maps are purely visual/structural.

Goal: Each room/area can have a text description for narrative purposes, either written manually or generated automatically.

Manual Descriptions:

UI panel to select an area and type a description
Descriptions saved with map data for export
AI-Generated Descriptions:

Based on room type, size, contents, and dungeon style
Example inputs: Room type "throne_room", size 12x8, contains "altar", "pillars", style "ancient_temple"
Example output: "A once-magnificent throne room, its marble columns now cracked and stained. The throne itself has been replaced with a crude stone altar, dark stains suggesting recent use in unholy rituals."
Architecture Options (TBD):

Client-side AI API call - Send room metadata to an LLM API, receive description
Template-based generation - Predefined sentence fragments combined procedurally
Hybrid - Templates for basic descriptions, AI for "enhanced" mode
3.3 Rename to Kyros Realmweaver
Goal: Update application branding throughout.

Changes:

Page title and header
Export file naming
Any logos or branding elements
Documentation references
Technical Considerations
Export Format Enhancement
With the new room/area system, the JSON export should include:

{
  "name": "My Custom Realm",
  "seed": 123456,
  "parameters": { ... },
  "levels": {
    "surface": {
      "tiles": [ ... ],
      "connections": [ ... ],
      "areas": [ ... ]
    }
  }
}
Game Engine Integration
The consuming game engine should be able to:

Render tiles with appropriate sprites based on type
Check isPassable for movement collision
Detect isConnection tiles for level transitions
Look up areaId for each tile to get room context
Display area description when player enters new room
Priority Order
Quick wins: Separate width/height, editable seed, more presets, rename
Content expansion: New biomes, subterranean styles, dungeon styles
Architecture features: Room grouping, area descriptions, AI integration