import { z } from "zod";

export const terrainTypes = ["island", "continent", "archipelago", "volcanic", "arctic"] as const;
export const featureDensities = ["sparse", "medium", "dense"] as const;
export const mapLevels = ["surface", "subterranean", "dungeon"] as const;

export const mapParametersSchema = z.object({
  width: z.number().int().min(16).max(128),
  height: z.number().int().min(16).max(128),
  terrainType: z.enum(terrainTypes),
  featureDensity: z.enum(featureDensities),
  seed: z.number().int().optional(),
  octaves: z.number().int().min(1).max(8),
  persistence: z.number().min(0.1).max(1),
  lacunarity: z.number().min(1).max(4),
});

export type MapParameters = z.infer<typeof mapParametersSchema>;
export type TerrainType = typeof terrainTypes[number];
export type FeatureDensity = typeof featureDensities[number];
export type MapLevel = typeof mapLevels[number];

export interface MapTile {
  char: string;
  type: string;
  elevation: number;
  moisture: number;
  isPassable: boolean;
  isConnection?: boolean;
  connectsTo?: MapLevel;
}

export interface GeneratedMap {
  id: string;
  level: MapLevel;
  width: number;
  height: number;
  tiles: MapTile[][];
  parameters: MapParameters;
  connections: MapConnection[];
}

export interface MapConnection {
  x: number;
  y: number;
  fromLevel: MapLevel;
  toLevel: MapLevel;
  type: "stairs_down" | "stairs_up" | "portal" | "cave_entrance";
}

export interface MapPreset {
  id: string;
  name: string;
  parameters: MapParameters;
}

export const insertMapPresetSchema = z.object({
  name: z.string().min(1).max(50),
  parameters: mapParametersSchema,
});

export type InsertMapPreset = z.infer<typeof insertMapPresetSchema>;

export const users = {} as any;
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
