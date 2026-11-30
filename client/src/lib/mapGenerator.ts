import { PerlinNoise } from "./perlin";
import type { MapParameters, MapTile, GeneratedMap, MapLevel, MapConnection, TerrainType, FeatureDensity } from "@shared/schema";

interface TerrainConfig {
  seaLevel: number;
  beachLevel: number;
  plainLevel: number;
  hillLevel: number;
  mountainLevel: number;
}

const TERRAIN_CONFIGS: Record<TerrainType, TerrainConfig> = {
  island: { seaLevel: 0.45, beachLevel: 0.48, plainLevel: 0.65, hillLevel: 0.78, mountainLevel: 0.88 },
  continent: { seaLevel: 0.35, beachLevel: 0.38, plainLevel: 0.6, hillLevel: 0.75, mountainLevel: 0.85 },
  archipelago: { seaLevel: 0.55, beachLevel: 0.58, plainLevel: 0.7, hillLevel: 0.82, mountainLevel: 0.92 },
  volcanic: { seaLevel: 0.4, beachLevel: 0.42, plainLevel: 0.55, hillLevel: 0.7, mountainLevel: 0.8 },
  arctic: { seaLevel: 0.38, beachLevel: 0.42, plainLevel: 0.6, hillLevel: 0.75, mountainLevel: 0.85 },
};

const DENSITY_MULTIPLIERS: Record<FeatureDensity, number> = {
  sparse: 0.7,
  medium: 1.0,
  dense: 1.4,
};

interface TileDefinition {
  char: string;
  type: string;
  isPassable: boolean;
}

const SURFACE_TILES: Record<string, TileDefinition> = {
  deepWater: { char: "~", type: "deep_water", isPassable: false },
  shallowWater: { char: "~", type: "shallow_water", isPassable: false },
  beach: { char: ".", type: "beach", isPassable: true },
  grass: { char: '"', type: "grass", isPassable: true },
  forest: { char: "T", type: "forest", isPassable: true },
  denseForest: { char: "#", type: "dense_forest", isPassable: true },
  hill: { char: "n", type: "hill", isPassable: true },
  mountain: { char: "^", type: "mountain", isPassable: false },
  peak: { char: "A", type: "peak", isPassable: false },
  river: { char: "=", type: "river", isPassable: false },
  snow: { char: "*", type: "snow", isPassable: true },
  lava: { char: "&", type: "lava", isPassable: false },
  volcano: { char: "V", type: "volcano", isPassable: false },
  ice: { char: "-", type: "ice", isPassable: true },
};

const SUBTERRANEAN_TILES: Record<string, TileDefinition> = {
  wall: { char: "#", type: "wall", isPassable: false },
  floor: { char: ".", type: "floor", isPassable: true },
  water: { char: "~", type: "underground_water", isPassable: false },
  stalactite: { char: "!", type: "stalactite", isPassable: true },
  stalagmite: { char: "i", type: "stalagmite", isPassable: true },
  crystal: { char: "*", type: "crystal", isPassable: true },
  chasm: { char: " ", type: "chasm", isPassable: false },
  mushroom: { char: "o", type: "mushroom", isPassable: true },
};

const DUNGEON_TILES: Record<string, TileDefinition> = {
  wall: { char: "#", type: "dungeon_wall", isPassable: false },
  floor: { char: ".", type: "dungeon_floor", isPassable: true },
  corridor: { char: "+", type: "corridor", isPassable: true },
  door: { char: "D", type: "door", isPassable: true },
  chest: { char: "C", type: "chest", isPassable: true },
  trap: { char: "x", type: "trap", isPassable: true },
  altar: { char: "O", type: "altar", isPassable: true },
  pillar: { char: "I", type: "pillar", isPassable: false },
};

const CONNECTION_TILES: Record<string, TileDefinition> = {
  stairsDown: { char: ">", type: "stairs_down", isPassable: true },
  stairsUp: { char: "<", type: "stairs_up", isPassable: true },
  caveEntrance: { char: "O", type: "cave_entrance", isPassable: true },
  portal: { char: "@", type: "portal", isPassable: true },
};

function generateSeed(): number {
  return Math.floor(Math.random() * 1000000);
}

function generateSurfaceMap(params: MapParameters, seed: number): { tiles: MapTile[][]; connections: MapConnection[] } {
  const elevationNoise = new PerlinNoise(seed);
  const moistureNoise = new PerlinNoise(seed + 1000);
  const config = TERRAIN_CONFIGS[params.terrainType];
  const densityMult = DENSITY_MULTIPLIERS[params.featureDensity];

  const tiles: MapTile[][] = [];
  const connections: MapConnection[] = [];

  const scale = 0.05 * densityMult;

  for (let y = 0; y < params.height; y++) {
    tiles[y] = [];
    for (let x = 0; x < params.width; x++) {
      const nx = x * scale;
      const ny = y * scale;

      let elevation = elevationNoise.fractalNoise(nx, ny, params.octaves, params.persistence, params.lacunarity);
      const moisture = moistureNoise.fractalNoise(nx + 100, ny + 100, 3, 0.5, 2);

      const centerX = params.width / 2;
      const centerY = params.height / 2;
      const distFromCenter = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
      const maxDist = Math.sqrt(Math.pow(centerX, 2) + Math.pow(centerY, 2));

      if (params.terrainType === "island" || params.terrainType === "archipelago") {
        const falloff = 1 - Math.pow(distFromCenter / maxDist, 2);
        elevation *= falloff;
      }

      let tileDef: TileDefinition;
      if (elevation < config.seaLevel * 0.7) {
        tileDef = SURFACE_TILES.deepWater;
      } else if (elevation < config.seaLevel) {
        tileDef = SURFACE_TILES.shallowWater;
      } else if (elevation < config.beachLevel) {
        tileDef = SURFACE_TILES.beach;
      } else if (elevation < config.plainLevel) {
        if (params.terrainType === "arctic" && elevation > config.plainLevel * 0.9) {
          tileDef = SURFACE_TILES.snow;
        } else if (moisture > 0.6 * densityMult) {
          tileDef = moisture > 0.8 ? SURFACE_TILES.denseForest : SURFACE_TILES.forest;
        } else {
          tileDef = SURFACE_TILES.grass;
        }
      } else if (elevation < config.hillLevel) {
        if (params.terrainType === "arctic") {
          tileDef = SURFACE_TILES.snow;
        } else {
          tileDef = SURFACE_TILES.hill;
        }
      } else if (elevation < config.mountainLevel) {
        if (params.terrainType === "volcanic" && moisture < 0.3) {
          tileDef = SURFACE_TILES.lava;
        } else if (params.terrainType === "arctic") {
          tileDef = SURFACE_TILES.ice;
        } else {
          tileDef = SURFACE_TILES.mountain;
        }
      } else {
        if (params.terrainType === "volcanic") {
          tileDef = SURFACE_TILES.volcano;
        } else {
          tileDef = SURFACE_TILES.peak;
        }
      }

      tiles[y][x] = {
        char: tileDef.char,
        type: tileDef.type,
        elevation,
        moisture,
        isPassable: tileDef.isPassable,
      };
    }
  }

  generateRivers(tiles, params, seed);

  const numConnections = Math.floor(2 + Math.random() * 3);
  for (let i = 0; i < numConnections; i++) {
    let attempts = 0;
    while (attempts < 100) {
      const x = Math.floor(Math.random() * (params.width - 4)) + 2;
      const y = Math.floor(Math.random() * (params.height - 4)) + 2;
      
      if (tiles[y][x].isPassable && tiles[y][x].type !== "river" && !tiles[y][x].isConnection) {
        const isHill = tiles[y][x].elevation > TERRAIN_CONFIGS[params.terrainType].hillLevel;
        tiles[y][x] = {
          ...tiles[y][x],
          char: isHill ? CONNECTION_TILES.caveEntrance.char : CONNECTION_TILES.stairsDown.char,
          type: isHill ? "cave_entrance" : "stairs_down",
          isConnection: true,
          connectsTo: "subterranean",
        };
        connections.push({
          x,
          y,
          fromLevel: "surface",
          toLevel: "subterranean",
          type: isHill ? "cave_entrance" : "stairs_down",
        });
        break;
      }
      attempts++;
    }
  }

  return { tiles, connections };
}

function generateRivers(tiles: MapTile[][], params: MapParameters, seed: number): void {
  const config = TERRAIN_CONFIGS[params.terrainType];
  const numRivers = params.featureDensity === "dense" ? 3 : params.featureDensity === "medium" ? 2 : 1;

  for (let r = 0; r < numRivers; r++) {
    let startX = -1, startY = -1;
    let attempts = 0;

    while (attempts < 100) {
      const x = Math.floor(Math.random() * params.width);
      const y = Math.floor(Math.random() * params.height);
      if (tiles[y][x].elevation > config.hillLevel) {
        startX = x;
        startY = y;
        break;
      }
      attempts++;
    }

    if (startX === -1) continue;

    let x = startX;
    let y = startY;
    const visited = new Set<string>();

    while (x >= 0 && x < params.width && y >= 0 && y < params.height) {
      const key = `${x},${y}`;
      if (visited.has(key)) break;
      visited.add(key);

      if (tiles[y][x].elevation < config.seaLevel) break;

      if (!tiles[y][x].isConnection && tiles[y][x].type !== "mountain" && tiles[y][x].type !== "peak") {
        tiles[y][x] = {
          ...tiles[y][x],
          char: SURFACE_TILES.river.char,
          type: "river",
          isPassable: false,
        };
      }

      let minElev = tiles[y][x].elevation;
      let nextX = x, nextY = y;
      
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < params.width && ny >= 0 && ny < params.height) {
          if (tiles[ny][nx].elevation < minElev && !visited.has(`${nx},${ny}`)) {
            minElev = tiles[ny][nx].elevation;
            nextX = nx;
            nextY = ny;
          }
        }
      }

      if (nextX === x && nextY === y) break;
      x = nextX;
      y = nextY;
    }
  }
}

function generateSubterraneanMap(params: MapParameters, seed: number, surfaceConnections: MapConnection[]): { tiles: MapTile[][]; connections: MapConnection[] } {
  const noise = new PerlinNoise(seed + 2000);
  const detailNoise = new PerlinNoise(seed + 3000);
  const tiles: MapTile[][] = [];
  const connections: MapConnection[] = [];

  const scale = 0.08 * DENSITY_MULTIPLIERS[params.featureDensity];
  const caveThreshold = 0.45;

  for (let y = 0; y < params.height; y++) {
    tiles[y] = [];
    for (let x = 0; x < params.width; x++) {
      const nx = x * scale;
      const ny = y * scale;

      const value = noise.fractalNoise(nx, ny, params.octaves, params.persistence, params.lacunarity);
      const detail = detailNoise.noise2D(nx * 2, ny * 2);

      let tileDef: TileDefinition;
      
      if (value > caveThreshold) {
        if (detail < 0.2) {
          tileDef = SUBTERRANEAN_TILES.water;
        } else if (detail > 0.85) {
          tileDef = SUBTERRANEAN_TILES.crystal;
        } else if (detail > 0.75) {
          tileDef = SUBTERRANEAN_TILES.mushroom;
        } else if (detail > 0.65) {
          tileDef = Math.random() > 0.5 ? SUBTERRANEAN_TILES.stalactite : SUBTERRANEAN_TILES.stalagmite;
        } else {
          tileDef = SUBTERRANEAN_TILES.floor;
        }
      } else if (value > caveThreshold - 0.1) {
        tileDef = SUBTERRANEAN_TILES.wall;
      } else {
        tileDef = value < 0.2 ? SUBTERRANEAN_TILES.chasm : SUBTERRANEAN_TILES.wall;
      }

      tiles[y][x] = {
        char: tileDef.char,
        type: tileDef.type,
        elevation: value,
        moisture: detail,
        isPassable: tileDef.isPassable,
      };
    }
  }

  for (const conn of surfaceConnections) {
    const x = Math.min(Math.max(conn.x, 2), params.width - 3);
    const y = Math.min(Math.max(conn.y, 2), params.height - 3);
    
    tiles[y][x] = {
      ...tiles[y][x],
      char: CONNECTION_TILES.stairsUp.char,
      type: "stairs_up",
      isPassable: true,
      isConnection: true,
      connectsTo: "surface",
    };
    connections.push({
      x,
      y,
      fromLevel: "subterranean",
      toLevel: "surface",
      type: "stairs_up",
    });
  }

  const numDungeonEntrances = Math.floor(1 + Math.random() * 2);
  for (let i = 0; i < numDungeonEntrances; i++) {
    let attempts = 0;
    while (attempts < 100) {
      const x = Math.floor(Math.random() * (params.width - 4)) + 2;
      const y = Math.floor(Math.random() * (params.height - 4)) + 2;
      
      if (tiles[y][x].isPassable && !tiles[y][x].isConnection) {
        tiles[y][x] = {
          ...tiles[y][x],
          char: CONNECTION_TILES.stairsDown.char,
          type: "stairs_down",
          isConnection: true,
          connectsTo: "dungeon",
        };
        connections.push({
          x,
          y,
          fromLevel: "subterranean",
          toLevel: "dungeon",
          type: "stairs_down",
        });
        break;
      }
      attempts++;
    }
  }

  return { tiles, connections };
}

function generateDungeonMap(params: MapParameters, seed: number, subConnections: MapConnection[]): { tiles: MapTile[][]; connections: MapConnection[] } {
  const tiles: MapTile[][] = [];
  const connections: MapConnection[] = [];

  for (let y = 0; y < params.height; y++) {
    tiles[y] = [];
    for (let x = 0; x < params.width; x++) {
      tiles[y][x] = {
        char: DUNGEON_TILES.wall.char,
        type: "dungeon_wall",
        elevation: 0,
        moisture: 0,
        isPassable: false,
      };
    }
  }

  const rooms: { x: number; y: number; w: number; h: number }[] = [];
  const numRooms = 8 + Math.floor(Math.random() * (params.featureDensity === "dense" ? 8 : params.featureDensity === "medium" ? 5 : 3));

  const random = seededRandom(seed + 4000);

  for (let i = 0; i < numRooms * 3; i++) {
    const roomW = 4 + Math.floor(random() * 6);
    const roomH = 4 + Math.floor(random() * 6);
    const roomX = 2 + Math.floor(random() * (params.width - roomW - 4));
    const roomY = 2 + Math.floor(random() * (params.height - roomH - 4));

    let overlaps = false;
    for (const room of rooms) {
      if (roomX < room.x + room.w + 2 && roomX + roomW + 2 > room.x &&
          roomY < room.y + room.h + 2 && roomY + roomH + 2 > room.y) {
        overlaps = true;
        break;
      }
    }

    if (!overlaps) {
      rooms.push({ x: roomX, y: roomY, w: roomW, h: roomH });
      
      for (let ry = roomY; ry < roomY + roomH; ry++) {
        for (let rx = roomX; rx < roomX + roomW; rx++) {
          tiles[ry][rx] = {
            char: DUNGEON_TILES.floor.char,
            type: "dungeon_floor",
            elevation: 0.5,
            moisture: 0,
            isPassable: true,
          };
        }
      }

      if (rooms.length >= numRooms) break;
    }
  }

  for (let i = 1; i < rooms.length; i++) {
    const prev = rooms[i - 1];
    const curr = rooms[i];

    const prevCenterX = Math.floor(prev.x + prev.w / 2);
    const prevCenterY = Math.floor(prev.y + prev.h / 2);
    const currCenterX = Math.floor(curr.x + curr.w / 2);
    const currCenterY = Math.floor(curr.y + curr.h / 2);

    if (random() > 0.5) {
      for (let x = Math.min(prevCenterX, currCenterX); x <= Math.max(prevCenterX, currCenterX); x++) {
        if (tiles[prevCenterY][x].type === "dungeon_wall") {
          tiles[prevCenterY][x] = {
            char: DUNGEON_TILES.corridor.char,
            type: "corridor",
            elevation: 0.5,
            moisture: 0,
            isPassable: true,
          };
        }
      }
      for (let y = Math.min(prevCenterY, currCenterY); y <= Math.max(prevCenterY, currCenterY); y++) {
        if (tiles[y][currCenterX].type === "dungeon_wall") {
          tiles[y][currCenterX] = {
            char: DUNGEON_TILES.corridor.char,
            type: "corridor",
            elevation: 0.5,
            moisture: 0,
            isPassable: true,
          };
        }
      }
    } else {
      for (let y = Math.min(prevCenterY, currCenterY); y <= Math.max(prevCenterY, currCenterY); y++) {
        if (tiles[y][prevCenterX].type === "dungeon_wall") {
          tiles[y][prevCenterX] = {
            char: DUNGEON_TILES.corridor.char,
            type: "corridor",
            elevation: 0.5,
            moisture: 0,
            isPassable: true,
          };
        }
      }
      for (let x = Math.min(prevCenterX, currCenterX); x <= Math.max(prevCenterX, currCenterX); x++) {
        if (tiles[currCenterY][x].type === "dungeon_wall") {
          tiles[currCenterY][x] = {
            char: DUNGEON_TILES.corridor.char,
            type: "corridor",
            elevation: 0.5,
            moisture: 0,
            isPassable: true,
          };
        }
      }
    }
  }

  for (const room of rooms) {
    const centerX = Math.floor(room.x + room.w / 2);
    const centerY = Math.floor(room.y + room.h / 2);
    
    if (random() > 0.7 && tiles[centerY][centerX].isPassable) {
      tiles[centerY][centerX] = {
        ...tiles[centerY][centerX],
        char: DUNGEON_TILES.chest.char,
        type: "chest",
      };
    } else if (random() > 0.8 && tiles[centerY][centerX].isPassable) {
      tiles[centerY][centerX] = {
        ...tiles[centerY][centerX],
        char: DUNGEON_TILES.altar.char,
        type: "altar",
      };
    }

    if (random() > 0.6) {
      const trapX = room.x + 1 + Math.floor(random() * (room.w - 2));
      const trapY = room.y + 1 + Math.floor(random() * (room.h - 2));
      if (tiles[trapY][trapX].type === "dungeon_floor") {
        tiles[trapY][trapX] = {
          ...tiles[trapY][trapX],
          char: DUNGEON_TILES.trap.char,
          type: "trap",
        };
      }
    }
  }

  const subToHere = subConnections.filter(c => c.toLevel === "dungeon");
  for (const conn of subToHere) {
    if (rooms.length > 0) {
      const room = rooms[0];
      const x = room.x + 1;
      const y = room.y + 1;
      
      tiles[y][x] = {
        ...tiles[y][x],
        char: CONNECTION_TILES.stairsUp.char,
        type: "stairs_up",
        isPassable: true,
        isConnection: true,
        connectsTo: "subterranean",
      };
      connections.push({
        x,
        y,
        fromLevel: "dungeon",
        toLevel: "subterranean",
        type: "stairs_up",
      });
    }
  }

  return { tiles, connections };
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

export function generateAllMaps(params: MapParameters): Map<MapLevel, GeneratedMap> {
  const maps = new Map<MapLevel, GeneratedMap>();
  const seed = params.seed ?? generateSeed();

  const surface = generateSurfaceMap({ ...params, seed }, seed);
  maps.set("surface", {
    id: `surface-${seed}`,
    level: "surface",
    width: params.width,
    height: params.height,
    tiles: surface.tiles,
    parameters: { ...params, seed },
    connections: surface.connections,
  });

  const subterranean = generateSubterraneanMap({ ...params, seed }, seed, surface.connections);
  maps.set("subterranean", {
    id: `subterranean-${seed}`,
    level: "subterranean",
    width: params.width,
    height: params.height,
    tiles: subterranean.tiles,
    parameters: { ...params, seed },
    connections: subterranean.connections,
  });

  const dungeon = generateDungeonMap({ ...params, seed }, seed, subterranean.connections);
  maps.set("dungeon", {
    id: `dungeon-${seed}`,
    level: "dungeon",
    width: params.width,
    height: params.height,
    tiles: dungeon.tiles,
    parameters: { ...params, seed },
    connections: dungeon.connections,
  });

  return maps;
}

export const LEGEND: Record<string, { char: string; description: string; category: string }> = {
  deep_water: { char: "~", description: "Deep Water", category: "Surface" },
  shallow_water: { char: "~", description: "Shallow Water", category: "Surface" },
  beach: { char: ".", description: "Beach/Sand", category: "Surface" },
  grass: { char: '"', description: "Grassland", category: "Surface" },
  forest: { char: "T", description: "Forest", category: "Surface" },
  dense_forest: { char: "#", description: "Dense Forest", category: "Surface" },
  hill: { char: "n", description: "Hills", category: "Surface" },
  mountain: { char: "^", description: "Mountain", category: "Surface" },
  peak: { char: "A", description: "Mountain Peak", category: "Surface" },
  river: { char: "=", description: "River", category: "Surface" },
  snow: { char: "*", description: "Snow", category: "Surface" },
  ice: { char: "-", description: "Ice", category: "Surface" },
  lava: { char: "&", description: "Lava", category: "Surface" },
  volcano: { char: "V", description: "Volcano", category: "Surface" },
  wall: { char: "#", description: "Cave Wall", category: "Subterranean" },
  floor: { char: ".", description: "Cave Floor", category: "Subterranean" },
  underground_water: { char: "~", description: "Underground Pool", category: "Subterranean" },
  stalactite: { char: "!", description: "Stalactite", category: "Subterranean" },
  stalagmite: { char: "i", description: "Stalagmite", category: "Subterranean" },
  crystal: { char: "*", description: "Crystal Formation", category: "Subterranean" },
  chasm: { char: " ", description: "Chasm/Void", category: "Subterranean" },
  mushroom: { char: "o", description: "Giant Mushroom", category: "Subterranean" },
  dungeon_wall: { char: "#", description: "Stone Wall", category: "Dungeon" },
  dungeon_floor: { char: ".", description: "Stone Floor", category: "Dungeon" },
  corridor: { char: "+", description: "Corridor", category: "Dungeon" },
  door: { char: "D", description: "Door", category: "Dungeon" },
  chest: { char: "C", description: "Treasure Chest", category: "Dungeon" },
  trap: { char: "x", description: "Trap", category: "Dungeon" },
  altar: { char: "O", description: "Altar", category: "Dungeon" },
  pillar: { char: "I", description: "Pillar", category: "Dungeon" },
  stairs_down: { char: ">", description: "Stairs Down", category: "Connection" },
  stairs_up: { char: "<", description: "Stairs Up", category: "Connection" },
  cave_entrance: { char: "O", description: "Cave Entrance", category: "Connection" },
  portal: { char: "@", description: "Portal", category: "Connection" },
};
